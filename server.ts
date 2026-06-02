import express, { Request, Response } from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// CORS - allow all origins (safe for public deployment)
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (_req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json());

// Health check endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    youtubeApiKey: !!process.env.YOUTUBE_API_KEY,
    geminiApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// ── YouTube search via YouTube Data API v3 (primary) ──
// Requires YOUTUBE_API_KEY env var from Google Cloud Console (YouTube Data API v3 enabled)
// Free tier: 10,000 quota units/day (~100 searches)
async function searchYouTubeViaDataAPI(query: string): Promise<any[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return [];

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=5&type=video&videoEmbeddable=true&key=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    console.log(`YouTube Data API returned ${response.status} for "${query}"`);
    return [];
  }

  const data: any = await response.json();
  if (!data.items || !Array.isArray(data.items)) return [];

  const videoIds = data.items.map((i: any) => i.id?.videoId).filter(Boolean);
  if (videoIds.length === 0) return [];

  // Batch-fetch durations via videos/list
  const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoIds.join(',')}&key=${apiKey}`;
  const statsRes = await fetch(statsUrl);
  const statsData: any = statsRes.ok ? await statsRes.json() : { items: [] };
  const durationMap: Record<string, number> = {};
  if (statsData.items) {
    for (const item of statsData.items) {
      durationMap[item.id] = parseISO8601Duration(item.contentDetails?.duration || 'PT0S');
    }
  }

  return data.items.map((item: any) => {
    const videoId = item.id?.videoId || '';
    return {
      title: item.snippet?.title || 'Unknown',
      artist: item.snippet?.channelTitle || 'Unknown',
      videoId,
      duration: durationMap[videoId] || 180,
      coverUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    };
  });
}

function parseISO8601Duration(dur: string): number {
  const match = dur.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 180;
  const h = parseInt(match[1] || '0', 10);
  const m = parseInt(match[2] || '0', 10);
  const s = parseInt(match[3] || '0', 10);
  return h * 3600 + m * 60 + s;
}

// ── YouTube search via Gemini API (fallback) ──
let _GoogleGenAI: any = null;
let genAI: any = null;
async function getGenAI() {
  if (!genAI && process.env.GEMINI_API_KEY) {
    if (!_GoogleGenAI) {
      const mod = await import('@google/genai');
      _GoogleGenAI = mod.GoogleGenAI;
    }
    genAI = new _GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAI;
}

async function searchYouTubeViaGemini(query: string): Promise<any[]> {
  const ai = await getGenAI();
  if (!ai) return [];

  const prompt = `You are a YouTube search API. Search for "${query}" and return ONLY a valid JSON array of exactly 5 results. No markdown, no code blocks, no explanation. Each object in the array must have these exact fields: "title" (string), "artist" (string - channel name), "videoId" (string - YouTube video ID), "duration" (number - approximate seconds), "coverUrl" (string - "https://img.youtube.com/vi/THE_VIDEO_ID/hqdefault.jpg"). Example: [{"title":"Example Song","artist":"Channel Name","videoId":"dQw4w9WgXcQ","duration":212,"coverUrl":"https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg"}]`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
  });

  let text = '';
  if (response.text) {
    text = response.text;
  } else if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
    text = response.candidates[0].content.parts[0].text;
  }

  if (!text) return [];

  const cleanJson = text
    .replace(/```json\s*/g, '')
    .replace(/```\s*/g, '')
    .replace(/```/g, '')
    .trim();

  const start = cleanJson.indexOf('[');
  const end = cleanJson.lastIndexOf(']');
  const jsonStr = start !== -1 && end > start ? cleanJson.substring(start, end + 1) : cleanJson;

  let results = JSON.parse(jsonStr);
  if (!Array.isArray(results)) throw new Error('Gemini did not return an array');

  return results.slice(0, 5).map((v: any) => ({
    title: v.title || 'Unknown',
    artist: v.artist || 'Unknown',
    videoId: v.videoId || '',
    duration: typeof v.duration === 'number' ? v.duration : 180,
    coverUrl: v.coverUrl || `https://img.youtube.com/vi/${v.videoId || ''}/hqdefault.jpg`,
  }));
}

// ── Unified YouTube search endpoint ──
app.post("/api/youtube/search", async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Missing or invalid query parameter" });
  }

  // Try YouTube Data API first, then Gemini, then give up
  const errors: string[] = [];

  // Attempt 1: YouTube Data API v3
  if (process.env.YOUTUBE_API_KEY) {
    try {
      const results = await searchYouTubeViaDataAPI(query);
      if (results.length > 0) {
        return res.json({ results, live: true, source: 'youtube-api' });
      }
    } catch (e: any) {
      errors.push(`YouTube Data API: ${e.message}`);
      console.log(`YouTube Data API error for "${query}": ${e.message}`);
    }
  }

  // Attempt 2: Gemini API
  if (process.env.GEMINI_API_KEY) {
    try {
      const results = await searchYouTubeViaGemini(query);
      if (results.length > 0) {
        return res.json({ results, live: true, source: 'gemini' });
      }
    } catch (e: any) {
      errors.push(`Gemini: ${e.message}`);
      console.log(`Gemini error for "${query}": ${e.message}`);
    }
  }

  // Both failed
  const msg = errors.length > 0
    ? `Search failed: ${errors.join('; ')}`
    : 'No search API configured. Set YOUTUBE_API_KEY or GEMINI_API_KEY.';
  console.log(`YouTube search failed for "${query}": ${msg}`);
  res.json({ results: [], live: false, error: msg });
});

// Helper to parse podcast duration (HH:MM:SS, MM:SS, or seconds) into seconds
function parsePodcastDuration(dur: any): number {
  if (!dur) return 0;
  if (typeof dur === 'number') return dur;
  if (typeof dur === 'string') {
    const parts = dur.split(':').map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2]))
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]))
      return parts[0] * 60 + parts[1];
    const n = parseInt(dur, 10);
    return isNaN(n) ? 0 : n;
  }
  return 0;
}

// Podcast search API route — uses iTunes Search + RSS feeds for audio streams
let _XMLParser: any = null;
let _rssParser: any = null;
async function getRssParser() {
  if (!_rssParser) {
    if (!_XMLParser) {
      const mod = await import('fast-xml-parser');
      _XMLParser = mod.XMLParser;
    }
    _rssParser = new _XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  }
  return _rssParser;
}
const podcastCache = new Map<string, { results: any[]; ts: number }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 min

app.post("/api/podcasts/search", async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Missing query" });
  }

  const cached = podcastCache.get(query);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return res.json({ results: cached.results });
  }

  try {
    const parser = await getRssParser();
    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=podcast&entity=podcast&limit=12`;
    const itRes = await fetch(itunesUrl);
    const itData = await itRes.json();
    const itResults: any[] = itData.results || [];

    if (!itResults.length) {
      return res.json({ results: [] });
    }

    const results: any[] = [];
    const batchSize = 4;
    for (let i = 0; i < itResults.length; i += batchSize) {
      const batch = itResults.slice(i, i + batchSize);
      const batchResults = await Promise.allSettled(
        batch.map(async (p: any) => {
          try {
            const feedRes = await fetch(p.feedUrl, {
              signal: AbortSignal.timeout(10000),
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PodcastPlayer/1.0)' },
            });
            const xml = await feedRes.text();
            const parsed = parser.parse(xml);
            const channel = parsed.rss?.channel || parsed.feed || null;
            if (!channel) return null;

            const items = channel.item || channel.entry || [];
            const episodes = Array.isArray(items) ? items : [items];
            const first = episodes[0];
            if (!first) return null;

            let audioUrl = null;
            if (first.enclosure) {
              audioUrl = first.enclosure['@_url'] || null;
            }
            if (!audioUrl && first['media:content']) {
              const mc = first['media:content'];
              audioUrl = mc['@_url'] || (Array.isArray(mc) ? mc[0]?.['@_url'] : null);
            }
            if (!audioUrl && first.link && typeof first.link === 'string') {
              audioUrl = first.link;
            }

            if (!audioUrl) return null;

            const duration = parsePodcastDuration(
              first['itunes:duration']?.['#text'] ||
              first['itunes:duration'] ||
              first['media:content']?.['@_duration'] ||
              0
            );

            const epTitle = (first.title || '').trim();
            const feedTitle = (channel.title || p.collectionName || '').trim();
            const finalTitle = epTitle || feedTitle;

            return {
              title: finalTitle.replace(/[\[\(].*?[\]\)]/g, '').trim() || finalTitle,
              author: p.artistName || channel['itunes:author']?.['#text'] || channel['itunes:author'] || channel.title || '',
              coverUrl: p.artworkUrl100?.replace('100x100', '600x600') ||
                        channel['itunes:image']?.['@_href'] || '',
              audioUrl,
              duration,
            };
          } catch {
            return null;
          }
        })
      );
      for (const r of batchResults) {
        if (r.status === 'fulfilled' && r.value) {
          results.push(r.value);
        }
      }
    }

    podcastCache.set(query, { results, ts: Date.now() });
    res.json({ results });
  } catch {
    res.json({ results: [] });
  }
});

// Export for Vercel serverless
export default app;

// Standalone server (used in dev and production)
async function startServer() {
  const PORT = parseInt(process.env.PORT || '3000', 10);

  const path = await import('path');
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Only start the server if not in a serverless environment
if (!process.env.VERCEL) {
  startServer();
}
