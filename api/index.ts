import express, { Request, Response } from 'express';
import type { ServerResponse, IncomingMessage } from 'http';

const app = express();
app.use(express.json());

// CORS
app.use((_req: any, res: any, next: any) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (_req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Health
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    youtubeApiKey: !!process.env.YOUTUBE_API_KEY,
    geminiApiKey: !!process.env.GEMINI_API_KEY,
    node: process.version,
  });
});

// YouTube search via YouTube Data API v3
app.post('/api/youtube/search', async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid query parameter' });
  }

  // Helper: parse ISO 8601 duration
  const parseDuration = (dur: string): number => {
    const m = dur.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!m) return 180;
    return (parseInt(m[1]||'0')*3600) + (parseInt(m[2]||'0')*60) + parseInt(m[3]||'0');
  };

  // Try each backend
  const errors: string[] = [];

  // --- YouTube Data API v3 ---
  if (process.env.YOUTUBE_API_KEY) {
    try {
      const apiKey = process.env.YOUTUBE_API_KEY;
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=5&type=video&videoEmbeddable=true&key=${apiKey}`;
      const searchRes = await fetch(searchUrl);
      if (searchRes.ok) {
        const searchData: any = await searchRes.json();
        const items: any[] = searchData.items || [];
        const videoIds = items.map((i: any) => i.id?.videoId).filter(Boolean);

        let durationMap: Record<string, number> = {};
        if (videoIds.length > 0) {
          const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoIds.join(',')}&key=${apiKey}`;
          const statsRes = await fetch(statsUrl);
          if (statsRes.ok) {
            const statsData: any = await statsRes.json();
            for (const v of (statsData.items || [])) {
              durationMap[v.id] = parseDuration(v.contentDetails?.duration || 'PT0S');
            }
          }
        }

        const results = items.map((item: any) => {
          const vid = item.id?.videoId || '';
          return {
            title: item.snippet?.title || 'Unknown',
            artist: item.snippet?.channelTitle || 'Unknown',
            videoId: vid,
            duration: durationMap[vid] || 180,
            coverUrl: `https://img.youtube.com/vi/${vid}/hqdefault.jpg`,
          };
        });

        if (results.length > 0) {
          return res.json({ results, live: true, source: 'youtube-api' });
        }
      } else {
        const errText = await searchRes.text().catch(() => '');
        errors.push(`YouTube Data API returned ${searchRes.status}: ${errText.substring(0,100)}`);
      }
    } catch (e: any) {
      errors.push(`YouTube Data API: ${e.message}`);
    }
  } else {
    errors.push('YOUTUBE_API_KEY not set');
  }

  // --- Gemini API (via direct HTTP, no SDK) ---
  if (process.env.GEMINI_API_KEY) {
    try {
      const geminiKey = process.env.GEMINI_API_KEY;
      const prompt = `Search YouTube for "${query}" and return exactly 5 results as a JSON array. Each item: title (string), artist (string - channel), videoId (string), duration (number - seconds). Return ONLY the JSON array.`;
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (geminiRes.ok) {
        const geminiData: any = await geminiRes.json();
        const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (text) {
          const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').replace(/```/g, '').trim();
          const start = clean.indexOf('[');
          const end = clean.lastIndexOf(']');
          const jsonStr = start !== -1 && end > start ? clean.substring(start, end + 1) : clean;
          const parsed = JSON.parse(jsonStr);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const results = parsed.slice(0, 5).map((v: any) => ({
              title: v.title || 'Unknown',
              artist: v.artist || 'Unknown',
              videoId: v.videoId || '',
              duration: typeof v.duration === 'number' ? v.duration : 180,
              coverUrl: `https://img.youtube.com/vi/${v.videoId || ''}/hqdefault.jpg`,
            }));
            return res.json({ results, live: true, source: 'gemini' });
          }
        }
      } else {
        const errText = await geminiRes.text().catch(() => '');
        errors.push(`Gemini returned ${geminiRes.status}: ${errText.substring(0,100)}`);
      }
    } catch (e: any) {
      errors.push(`Gemini: ${e.message}`);
    }
  } else {
    errors.push('GEMINI_API_KEY not set');
  }

  const msg = errors.join('; ');
  console.log(`YouTube search failed for "${query}": ${msg}`);
  res.json({ results: [], live: false, error: msg });
});

// ── Podcast search ──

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
const CACHE_TTL = 30 * 60 * 1000;

app.post('/api/podcasts/search', async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Missing query' });
  }

  const cached = podcastCache.get(query);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return res.json({ results: cached.results });
  }

  try {
    const parser = await getRssParser();
    const itRes = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=podcast&entity=podcast&limit=12`);
    if (!itRes.ok) return res.json({ results: [] });
    const itData: any = await itRes.json();
    const itResults: any[] = itData.results || [];
    if (!itResults.length) return res.json({ results: [] });

    const results: any[] = [];
    for (let i = 0; i < itResults.length; i += 4) {
      const batch = itResults.slice(i, i + 4);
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
            if (first.enclosure) audioUrl = first.enclosure['@_url'] || null;
            if (!audioUrl && first['media:content']) {
              const mc = first['media:content'];
              audioUrl = mc['@_url'] || (Array.isArray(mc) ? mc[0]?.['@_url'] : null);
            }
            if (!audioUrl && first.link && typeof first.link === 'string') audioUrl = first.link;
            if (!audioUrl) return null;

            const epTitle = (first.title || '').trim();
            const feedTitle = (channel.title || p.collectionName || '').trim();
            const finalTitle = epTitle || feedTitle;

            return {
              title: finalTitle.replace(/[\[\(].*?[\]\)]/g, '').trim() || finalTitle,
              author: p.artistName || channel['itunes:author']?.['#text'] || channel['itunes:author'] || channel.title || '',
              coverUrl: p.artworkUrl100?.replace('100x100', '600x600') || channel['itunes:image']?.['@_href'] || '',
              audioUrl,
              duration: parsePodcastDuration(
                first['itunes:duration']?.['#text'] || first['itunes:duration'] || first['media:content']?.['@_duration'] || 0
              ),
            };
          } catch { return null; }
        })
      );
      for (const r of batchResults) {
        if (r.status === 'fulfilled' && r.value) results.push(r.value);
      }
    }

    podcastCache.set(query, { results, ts: Date.now() });
    res.json({ results });
  } catch {
    res.json({ results: [] });
  }
});

// Export for Vercel
export default app;
