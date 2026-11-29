import { rateLimited, tooMany } from "@/lib/rate";
import { draftWithAI } from "@/lib/ai";
import { factValue, requiredFacts, templateComplaint } from "@/lib/describe";
import { sectionLabel, sectionsFor } from "@/lib/legal";
import { SCAM_LABEL } from "@/lib/scams";
import type { Draft } from "@/lib/types";

export async function POST(req: Request) {
  if (rateLimited(req, "draft")) return tooMany();
  const body = (await req.json().catch(() => null)) as { draft?: Draft; utr?: string } | null;
  const draft = body?.draft;
  if (!draft?.facts) return Response.json({ error: "no_draft" }, { status: 400 });
  const lang = draft.lang === "hi" ? "hi" : "en";
  const sections = sectionsFor(draft.facts.scamType).map(sectionLabel).join(", ");

  // Only facts the citizen confirmed are sent to the model.
  const confirmed: Record<string, string> = {};
  for (const k of requiredFacts(draft.category)) {
    const v = factValue(k, draft.facts, lang);
    if (v && draft.confirmed.includes(k)) confirmed[k] = v;
  }
  if (body?.utr) confirmed.utr = body.utr;

  const text = await draftWithAI({
    lang,
    story: draft.story,
    confirmed,
    typeLabel: SCAM_LABEL[draft.facts.scamType ?? "other"][lang],
    sections,
    onBehalf: draft.onBehalf ? `${draft.onBehalf.helperName || "helper"} for ${draft.onBehalf.victimName || draft.onBehalf.relation}` : undefined,
  });
  return Response.json({ complaint: text ?? templateComplaint(draft, lang, body?.utr), source: text ? "ai" : "template" });
}
