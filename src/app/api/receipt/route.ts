import { rateLimited, tooMany } from "@/lib/rate";
import { aiEnabled, readReceiptWithAI } from "@/lib/ai";

const MAX_BYTES = 6 * 1024 * 1024;

export async function POST(req: Request) {
  if (rateLimited(req, "receipt")) return tooMany();
  if (!aiEnabled()) return Response.json({ error: "key_not_set" }, { status: 503 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File) || !file.type.startsWith("image/")) return Response.json({ error: "no_image" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413 });
  const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const out = await readReceiptWithAI(`data:${file.type};base64,${b64}`);
  if (!out) return Response.json({ error: "failed" }, { status: 502 });
  return Response.json(out);
}
