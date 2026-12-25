interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

const DEFAULT_UNLOCK_AT = '2026-12-31T23:55:00+05:30';

export default function handler(req: ServerlessRequest, res: ServerlessResponse) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const unlockAtRaw = process.env.UNLOCK_AT || DEFAULT_UNLOCK_AT;
  const unlockAtMs = Date.parse(unlockAtRaw);
  const nowMs = Date.now();

  if (Number.isNaN(unlockAtMs)) {
    return res.status(500).json({ error: 'Invalid UNLOCK_AT configuration' });
  }

  const remainingMs = Math.max(0, unlockAtMs - nowMs);
  const unlocked = nowMs >= unlockAtMs;

  if (!unlocked) {
    return res.status(200).json({
      unlocked: false,
      serverTime: nowMs,
      unlockAt: unlockAtRaw,
      remainingMs,
    });
  }

  const timeSecret = process.env.TIME_SECRET;
  if (!timeSecret) {
    return res.status(500).json({ error: 'TIME_SECRET is not configured on the server' });
  }

  return res.status(200).json({
    unlocked: true,
    serverTime: nowMs,
    unlockAt: unlockAtRaw,
    remainingMs: 0,
    timeSecret,
  });
}
