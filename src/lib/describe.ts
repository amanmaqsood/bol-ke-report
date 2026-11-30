import { formatINR } from "./numbers";
import { SCAM_LABEL } from "./scams";
import { sectionsFor, sectionLabel } from "./legal";
import type { Category, Draft, FactKey, Facts, Lang, When } from "./types";

// Turns facts into what the app shows and says, in English or Hindi.

const PART: Record<string, { en: string; hi: string }> = {
  morning: { en: "in the morning", hi: "सुबह" },
  afternoon: { en: "in the afternoon", hi: "दोपहर" },
  evening: { en: "in the evening", hi: "शाम" },
  night: { en: "at night", hi: "रात" },
};

export function whenText(w: When | undefined, lang: Lang, now = new Date()): string | undefined {
  if (!w) return undefined;
  const [y, m, d] = w.date.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today.getTime() - date.getTime()) / 86400000);
  let day: string;
  if (diff === 0) day = lang === "hi" ? "आज" : "today";
  else if (diff === 1) day = lang === "hi" ? "कल" : "yesterday";
  else day = date.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long" });
  const part = w.part ? PART[w.part][lang] : "";
  const time = w.time ? (lang === "hi" ? `${w.time} बजे` : `at ${w.time}`) : "";
  return [day, part, time].filter(Boolean).join(" ");
}

export function factValue(key: FactKey, facts: Facts, lang: Lang): string | undefined {
  switch (key) {
    case "amount":
      return facts.amount !== undefined ? formatINR(facts.amount) : undefined;
    case "when":
      return whenText(facts.when, lang);
    default:
      return facts[key];
  }
}

export function requiredFacts(category: Category): FactKey[] {
  return category === "money" ? ["amount", "app", "platform", "when", "handle"] : ["platform", "when", "handle"];
}

export function missingFacts(draft: Pick<Draft, "category" | "facts" | "skipped">): FactKey[] {
  return requiredFacts(draft.category).filter((k) => factValue(k, draft.facts, "en") === undefined && !draft.skipped.includes(k));
}

/** The read-back, one line per fact so each card can light up while it is spoken. */
export function readBackLines(draft: Pick<Draft, "category" | "facts">, lang: Lang): { key: FactKey; line: string }[] {
  const f = draft.facts;
  const out: { key: FactKey; line: string }[] = [];
  const v = (k: FactKey) => factValue(k, f, lang);
  if (lang === "hi") {
    if (v("amount")) out.push({ key: "amount", line: `आपने ${spokenRupees(f.amount!, "hi")} भेजे` });
    if (v("app")) out.push({ key: "app", line: `${f.app} से` });
    if (v("platform")) out.push({ key: "platform", line: `यह ${f.platform} पर शुरू हुआ` });
    if (v("when")) out.push({ key: "when", line: `${v("when")}` });
    if (v("handle")) out.push({ key: "handle", line: `सामने वाले की पहचान: ${spellHandle(f.handle!, "hi")}` });
  } else {
    if (v("amount")) out.push({ key: "amount", line: `You sent ${spokenRupees(f.amount!, "en")}` });
    if (v("app")) out.push({ key: "app", line: `through ${f.app}` });
    if (v("platform")) out.push({ key: "platform", line: `It started on ${f.platform}` });
    if (v("when")) out.push({ key: "when", line: `${v("when")}` });
    if (v("handle")) out.push({ key: "handle", line: `The other side used ${spellHandle(f.handle!, "en")}` });
  }
  return out;
}

/** Large amounts are read twice in the flow; this gives the words. */
export function spokenRupees(n: number, lang: Lang) {
  const s = Math.round(n).toLocaleString("en-IN");
  return lang === "hi" ? `${s} रुपये` : `${s} rupees`;
}

/** UPI IDs are spelled out so a misheard letter is caught. */
export function spellHandle(h: string, lang: Lang) {
  // Only Latin handles are spelled out; anything else is shown as it is.
  if (!/^[\x20-\x7E]+$/.test(h)) return h;
  const dot = lang === "hi" ? "डॉट" : "dot";
  const spell = (s: string) =>
    s
      .split("")
      .filter((c) => c.trim())
      .map((c) => (c === "." ? dot : c === "_" ? "underscore" : c))
      .join(" ");
  if (h.startsWith("+91")) return (lang === "hi" ? "प्लस नाइन वन, " : "plus nine one, ") + spell(h.slice(3));
  const [user, psp] = h.split("@");
  if (psp === undefined) return spell(h);
  return `${spell(user)} ${lang === "hi" ? "एट द रेट" : "at"} ${psp}`;
}

export const QUESTIONS: Record<FactKey, { en: string; hi: string }> = {
  amount: { en: "How much money went?", hi: "कितने पैसे गए?" },
  app: { en: "Which app or bank did the money go through?", hi: "पैसे किस ऐप या बैंक से गए?" },
  platform: { en: "Where did it start? A call, WhatsApp, Telegram, a link?", hi: "यह कहाँ से शुरू हुआ? कॉल, व्हाट्सएप, टेलीग्राम, या कोई लिंक?" },
  when: { en: "When did it happen?", hi: "यह कब हुआ?" },
  handle: { en: "Which UPI ID or phone number was it? Say it slowly.", hi: "कौन सी UPI ID या फ़ोन नंबर था? धीरे-धीरे बोलिए।" },
};

export const FACT_LABEL: Record<FactKey, { en: string; hi: string }> = {
  amount: { en: "Amount lost", hi: "गई हुई रकम" },
  app: { en: "Paid through", hi: "किससे भेजे" },
  platform: { en: "Where it started", hi: "कहाँ से शुरू हुआ" },
  when: { en: "When", hi: "कब" },
  handle: { en: "Their UPI ID or number", hi: "उनकी UPI ID या नंबर" },
};

/** Complaint text used when no AI key is set, or when the model fails. */
export function templateComplaint(draft: Draft, lang: Lang, utr?: string): string {
  const f = draft.facts;
  const type = SCAM_LABEL[f.scamType ?? "other"][lang];
  const when = whenText(f.when, lang) ?? (lang === "hi" ? "हाल ही में" : "recently");
  const sections = sectionsFor(f.scamType).map(sectionLabel).join(", ");
  const by = draft.onBehalf
    ? lang === "hi"
      ? `यह शिकायत ${draft.onBehalf.helperName || "परिवार के सदस्य"} द्वारा ${draft.onBehalf.victimName || "पीड़ित"} की ओर से, उनकी सहमति से दर्ज की जा रही है। `
      : `This complaint is filed by ${draft.onBehalf.helperName || "a family member"} on behalf of ${draft.onBehalf.victimName || "the victim"}, with their consent. `
    : "";

  if (lang === "hi") {
    const money = f.amount !== undefined ? `मुझसे ${formatINR(f.amount)}${f.app ? ` ${f.app} के ज़रिए` : ""} ले लिए गए। ` : "";
    return (
      `${by}विषय: ${type} की शिकायत।\n\n` +
      `${when} मेरे साथ ${type} हुई। ${f.platform ? `यह ${f.platform} पर शुरू हुआ। ` : ""}${money}` +
      `${f.handle ? `पैसे या संपर्क इस पहचान से जुड़े हैं: ${f.handle}। ` : ""}${utr ? `लेन-देन संदर्भ (UTR): ${utr}। ` : ""}\n\n` +
      `मेरे अपने शब्दों में: "${draft.story.trim()}"\n\n` +
      `कृपया संबंधित बैंक को राशि रोकने के लिए सूचित करें और जाँच शुरू करें। संदर्भ धाराएँ: ${sections}।`
    );
  }
  const money = f.amount !== undefined ? `I lost ${formatINR(f.amount)}${f.app ? ` through ${f.app}` : ""}. ` : "";
  return (
    `${by}Subject: Complaint about ${type.toLowerCase()}.\n\n` +
    `This happened ${when}. ${f.platform ? `It started on ${f.platform}. ` : ""}${money}` +
    `${f.handle ? `The money or contact is linked to: ${f.handle}. ` : ""}${utr ? `Transaction reference (UTR): ${utr}. ` : ""}\n\n` +
    `In my own words: "${draft.story.trim()}"\n\n` +
    `Please alert the receiving bank to hold the amount and open an investigation. Reference sections: ${sections}.`
  );
}

export function newRef(now = Date.now()) {
  const d = new Date(now);
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const tail = Math.floor((now % 100000) + Math.random() * 900000).toString().slice(-5).padStart(5, "0");
  return `BKR-${stamp}-${tail}`;
}
