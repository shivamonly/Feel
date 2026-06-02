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

// Export for Vercel
export default app;
