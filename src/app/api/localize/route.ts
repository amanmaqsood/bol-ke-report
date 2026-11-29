import { rateLimited, tooMany } from "@/lib/rate";
import { aiEnabled, translateLines } from "@/lib/ai";
import { VOICE_CODES } from "@/lib/languages";
import type { VoiceLang } from "@/lib/types";

// Translates the app's spoken lines into the citizen's language. Without a
// key it returns the lines unchanged and the browser reads them in English.

export async function POST(req: Request) {
  if (rateLimited(req, "localize")) return tooMany();
  const body = (await req.json().catch(() => null)) as { lines?: string[]; lang?: string } | null;
  const lines = (body?.lines ?? []).filter((l) => typeof l === "string").slice(0, 12).map((l) => l.slice(0, 300));
  const lang = (VOICE_CODES.includes(body?.lang as VoiceLang) ? body!.lang : "en") as VoiceLang;
  if (!lines.length) return Response.json({ lines: [], translated: false });
  if (!aiEnabled() || lang === "en" || lang === "hi") return Response.json({ lines, translated: false });
  const out = await translateLines(lines, lang);
  return Response.json({ lines: out ?? lines, translated: Boolean(out) });
}
