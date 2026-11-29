import { rateLimited, tooMany } from "@/lib/rate";
import { aiEnabled, transcribe } from "@/lib/ai";
import { redactSecrets } from "@/lib/sensitive";
import type { Lang } from "@/lib/types";

const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  if (rateLimited(req, "transcribe")) return tooMany();
  if (!aiEnabled()) return Response.json({ error: "key_not_set" }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("audio");
  const lang = (form?.get("lang") === "hi" ? "hi" : "en") as Lang;
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "no_audio" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });

  const out = await transcribe(file, lang);
  if (!out) return Response.json({ error: "failed" }, { status: 502 });
  const { text, found } = redactSecrets(out.text);
  return Response.json({ text, confidence: out.confidence, secrets: found });
}
