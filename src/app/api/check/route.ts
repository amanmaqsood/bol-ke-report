import { rateLimited, tooMany } from "@/lib/rate";
import { checkWithAI } from "@/lib/ai";
import { checkMessage } from "@/lib/check";
import { checkHandle } from "@/lib/radar";
import { redactSecrets } from "@/lib/sensitive";
import type { ScamType } from "@/lib/types";

const TYPES = new Set<ScamType>(["job", "kyc", "customer_care", "investment", "upi_collect", "digital_arrest", "sextortion", "marketplace", "loan_app", "lottery", "hacking", "fake_profile", "harassment", "other"]);

export async function POST(req: Request) {
  if (rateLimited(req, "check")) return tooMany();
  const body = (await req.json().catch(() => null)) as { text?: string; lang?: string } | null;
  const raw = body?.text?.slice(0, 2000) ?? "";
  if (!raw.trim()) return Response.json({ error: "no_text" }, { status: 400 });
  const { text, found } = redactSecrets(raw);
  const rules = checkMessage(text);
  const model = await checkWithAI(text, body?.lang === "hi" ? "hi" : "en");

  // The rules decide the minimum; the model can only raise the verdict.
  const rank = { no_pattern: 0, suspicious: 1, likely_scam: 2 } as const;
  let verdict = rules.verdict;
  if (model && model.verdict in rank && rank[model.verdict as keyof typeof rank] > rank[verdict]) verdict = model.verdict as typeof verdict;
  const modelType = model?.scamType && TYPES.has(model.scamType as ScamType) ? (model.scamType as ScamType) : undefined;
  const type = rules.type ?? (modelType !== "other" ? modelType : undefined);
  const radar = rules.handle ? checkHandle(rules.handle) : null;
  if (radar && radar.count >= 5) verdict = "likely_scam";

  return Response.json({ verdict, type, flags: rules.flags, handle: rules.handle, radar, reasons: model?.reasons ?? [], secrets: found, source: model ? "ai" : "rules" });
}
