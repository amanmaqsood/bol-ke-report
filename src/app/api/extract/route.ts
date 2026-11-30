import { rateLimited, tooMany } from "@/lib/rate";
import { extractWithAI } from "@/lib/ai";
import { extractFacts, mergeFacts } from "@/lib/extract";
import { isAsciiHandle, latinHandle } from "@/lib/translit";
import { redactSecrets } from "@/lib/sensitive";
import type { Facts } from "@/lib/types";

// Rule-based reading always runs. When a key is set, the model's reading is
// laid over it, then checked again by the rules (a handle must look like one).

export async function POST(req: Request) {
  if (rateLimited(req, "extract")) return tooMany();
  const body = (await req.json().catch(() => null)) as { text?: string; today?: string } | null;
  const raw = body?.text?.slice(0, 4000) ?? "";
  if (!raw.trim()) return Response.json({ error: "no_text" }, { status: 400 });
  const { text, found } = redactSecrets(raw);
  const today = /^\d{4}-\d{2}-\d{2}$/.test(body?.today ?? "") ? body!.today! : new Date().toISOString().slice(0, 10);
  const [y, m, d] = today.split("-").map(Number);
  const rules = extractFacts(text, new Date(y, m - 1, d, 12));

  const model = await extractWithAI(text, today);
  let facts: Facts = rules;
  if (model) {
    const cleaned: Facts = { ...model };
    if (cleaned.handle && !/@|\d{6,}/.test(cleaned.handle)) cleaned.handle = undefined;
    facts = mergeFacts(rules, cleaned);
    // The citizen's own digits beat the model's reading of them.
    if (rules.amount !== undefined) facts.amount = rules.amount;
    if (rules.handle) facts.handle = rules.handle;
    // A specific pattern found by the rules beats a vague model label.
    if (rules.scamType && (!model.scamType || model.scamType === "other")) facts.scamType = rules.scamType;
    if (rules.app && rules.app !== "UPI") facts.app = rules.app;
  }
  // UPI IDs are always Latin letters. Convert a Devanagari one, or drop it so the app asks again.
  if (facts.handle && !isAsciiHandle(facts.handle)) facts.handle = latinHandle(facts.handle);
  const cap = (v?: string) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : v);
  facts.platform = cap(facts.platform);
  facts.app = cap(facts.app);
  return Response.json({ facts, source: model ? "ai" : "rules", secrets: found, text });
}
