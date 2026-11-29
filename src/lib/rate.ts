import "server-only";

// A small per-visitor limit on the routes that spend API credit. It lives in
// memory, so each server instance counts separately; enough to stop a script
// from draining the key on a public demo link.

const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 60;
const hits = new Map<string, number[]>();

export function rateLimited(req: Request, bucket: string): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
}

export const tooMany = () => Response.json({ error: "slow_down" }, { status: 429 });
