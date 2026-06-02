export default function handler(req: any, res: any) {
  res.status(200).json({
    status: 'ok',
    youtubeApiKey: !!process.env.YOUTUBE_API_KEY,
    geminiApiKey: !!process.env.GEMINI_API_KEY,
    node: process.version,
  });
}
