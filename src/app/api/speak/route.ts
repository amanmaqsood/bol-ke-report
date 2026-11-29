import { rateLimited, tooMany } from "@/lib/rate";
import { aiEnabled, speakWithAI } from "@/lib/ai";
import { VOICE_CODES } from "@/lib/languages";
import type { VoiceLang } from "@/lib/types";

export async function POST(req: Request) {
  if (rateLimited(req, "speak")) return tooMany();
  if (!aiEnabled()) return Response.json({ error: "key_not_set" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { text?: string; lang?: string } | null;
  const text = body?.text?.trim();
  if (!text) return Response.json({ error: "no_text" }, { status: 400 });
  const lang = (VOICE_CODES.includes(body?.lang as VoiceLang) ? body!.lang : "en") as VoiceLang;
  const audio = await speakWithAI(text, lang);
  if (!audio) return Response.json({ error: "failed" }, { status: 502 });
  return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
