import { extractFacts, findAmount } from "./extract";
import { findNumbers } from "./numbers";
import type { Facts } from "./types";

// Understands the short replies people give to a read-back:
// "haan", "sahi hai", "nahi, 18000 nahi 8000", "pata nahi", "haan bhejo".

export type Intent =
  | { kind: "yes" }
  | { kind: "no" }
  | { kind: "correction"; facts: Facts }
  | { kind: "skip" }
  | { kind: "submit" }
  | { kind: "repeat" }
  | { kind: "unclear" };

const DEV = "[\\u0600-\\u06FF\\u0900-\\u0D7F]";
const word = (w: string) => new RegExp(`(?<![a-z]|${DEV})(${w})(?![a-z]|${DEV})`, "i");

const YES = word("haan|haa|ha|han|haanji|hanji|ji haan|ji|sahi|sahi hai|theek|thik|theek hai|correct|yes|yeah|yep|right|bilkul|okay|ok|done|हाँ|हां|हा|जी|सही|ठीक|बिल्कुल|aamaa|aama|aam|ஆமா|ஆம்|சரி|avunu|అవును|సరే|হ্যাঁ|হাঁ|ঠিক|ho|हो|બરાબર|હા|houdu|ಹೌದು|ಸರಿ|athe|അതെ|ശരി|ਹਾਂ|ਠੀਕ|ହଁ|ଠିକ|ہاں|جی|ٹھیک|درست|হয়|ঠিক আছে");
const NO = word("nahi|nahin|nai|na|no|nope|galat|wrong|not right|नहीं|नही|ना|गलत|ग़लत|illai|illa|இல்லை|தவறு|kaadu|కాదు|లేదు|না|ভুল|नाही|ના|ખોટું|ಇಲ್ಲ|ತಪ್ಪು|alla|അല്ല|ഇല്ല|ਨਹੀਂ|ਗਲਤ|ନା|ନାହିଁ|نہیں|غلط|নহয়|নাই");
const SKIP = word("pata nahi|pata nahin|maloom nahi|malum nahi|nahi pata|don'?t know|do not know|not sure|skip|chhodo|chodo|aage|next|पता नहीं|मालूम नहीं|छोड़ो|आगे");
const SUBMIT = word("bhejo|bhej do|bhej dijiye|submit|send|file karo|file it|darj karo|भेजो|भेज दो|सबमिट|दर्ज करो");
const REPEAT = word("phir se|fir se|dobara|repeat|again|kya bola|samjha nahi|फिर से|दोबारा");

export function parseIntent(raw: string, context: "confirm" | "ask" | "submit" = "confirm"): Intent {
  const text = raw.trim().toLowerCase();
  if (!text) return { kind: "unclear" };

  if (REPEAT.test(text)) return { kind: "repeat" };
  if (SKIP.test(text)) return { kind: "skip" };

  const facts = extractFacts(text);
  const nums = findNumbers(text).filter((n) => n.value > 0);
  const hasFact = Object.entries(facts).some(([k, v]) => k !== "scamType" && v !== undefined);

  // "Nahi, 18000 nahi, 8000": the last amount is the correction.
  if (NO.test(text) && nums.length) {
    const corrected = { ...facts, amount: nums[nums.length - 1].value };
    return { kind: "correction", facts: corrected };
  }
  if (hasFact && context !== "submit") {
    const amount = findAmount(text) ?? (nums.length ? nums[nums.length - 1].value : undefined);
    return { kind: "correction", facts: { ...facts, amount } };
  }
  if (context === "submit" && SUBMIT.test(text)) return { kind: "submit" };
  if (NO.test(text)) return { kind: "no" };
  if (SUBMIT.test(text)) return context === "submit" ? { kind: "submit" } : { kind: "yes" };
  if (YES.test(text)) return context === "submit" ? { kind: "submit" } : { kind: "yes" };
  return { kind: "unclear" };
}

const RELATIONS: [RegExp, string][] = [
  [/mummy|mumma|maa|mother|mom|ammi|मम्मी|माँ|मां|अम्मी/i, "mother"],
  [/papa|pitaji|father|dad|abbu|पापा|पिताजी|अब्बू/i, "father"],
  [/dadi|nani|grandmother|दादी|नानी/i, "grandmother"],
  [/dada|nana|grandfather|दादा|नाना/i, "grandfather"],
  [/dost|friend|दोस्त/i, "friend"],
  [/bhai|brother|भाई/i, "brother"],
  [/behen|bahan|sister|बहन/i, "sister"],
  [/pati|husband|पति/i, "husband"],
  [/patni|wife|पत्नी/i, "wife"],
];

/** Detects "main apni mummy ke liye bhar raha hoon" and similar. */
export function detectOnBehalf(text: string): string | undefined {
  const t = text.toLowerCase();
  const filingFor = /(ke liye|ki taraf se|for my|on behalf of|के लिए|की तरफ से)/i.test(t);
  if (!filingFor) return undefined;
  for (const [re, rel] of RELATIONS) if (re.test(t)) return rel;
  return undefined;
}
