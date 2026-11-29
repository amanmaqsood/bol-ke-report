import { rateLimited, tooMany } from "@/lib/rate";
import { aiEnabled, speakWithAI } from "@/lib/ai";

export async function POST(req: Request) {
  if (rateLimited(req, "speak")) return tooMany();
  if (!aiEnabled()) return Response.json({ error: "key_not_set" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { text?: string; lang?: string } | null;
  const text = body?.text?.trim();
  if (!text) return Response.json({ error: "no_text" }, { status: 400 });
  const audio = await speakWithAI(text, body?.lang === "hi" ? "hi" : "en");
  if (!audio) return Response.json({ error: "failed" }, { status: 502 });
  return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
