import type { Request, Response } from 'express';

let handler: ((req: Request, res: Response) => void) | null = null;

try {
  const mod = await import('../server');
  handler = mod.default;
} catch (e: any) {
  console.error('Failed to load server module:', e?.message || e);
}

export default async function serverlessHandler(req: Request, res: Response) {
  if (!handler) {
    res.status(500).json({ error: 'Server module failed to load', details: 'Check Vercel function logs' });
    return;
  }

  // Wait for Express to finish sending the response
  await new Promise<void>((resolve, reject) => {
    res.on('finish', resolve);
    res.on('error', reject);
    handler!(req, res);
  });
}
