import "server-only";
import OpenAI from "openai";
import { z } from "zod";
import type { Facts, Lang, ScamType } from "./types";

// Five bounded model calls. Each one has a timeout and returns null on any
// failure, so the caller falls back to deterministic code and the citizen's
// report keeps moving.

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const TRANSCRIBE_MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe";
const TTS_MODEL = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const TTS_VOICE = process.env.OPENAI_TTS_VOICE || "sage";

export function aiEnabled() {
  const k = process.env.OPENAI_API_KEY;
  return Boolean(k && k.startsWith("sk-") && k.length > 20);
}

let client: OpenAI | null = null;
function ai() {
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 15000, maxRetries: 0 });
  return client;
}

/** Words that speech models often miss in Indian fraud reports. */
export const VOCABULARY =
  "PhonePe, Google Pay, GPay, Paytm, BHIM, UPI, UTR, NEFT, IMPS, Telegram, WhatsApp, Instagram, OLX, KYC, OTP, " +
  "CBI, digital arrest, hazaar, lakh, crore, sau, rupaye, @ybl, @okaxis, @okhdfcbank, @oksbi, @paytm, @ibl, @axl, @upi, " +
  "bhej diye, kat gaye, aaj, kal, parso, subah, shaam, raat, 1930";

export async function transcribe(file: File, lang: Lang): Promise<{ text: string; confidence: number | null } | null> {
  if (!aiEnabled()) return null;
  try {
    const res = await ai().audio.transcriptions.create({
      file,
      model: TRANSCRIBE_MODEL,
      response_format: "json",
      include: ["logprobs"],
      prompt:
        `The speaker is reporting an online money fraud in India, in ${lang === "hi" ? "Hindi or Hinglish" : "English, Hindi or Hinglish"}. ` +
        `Write numbers as digits. Keep UPI IDs exact. Vocabulary: ${VOCABULARY}`,
    });
    const logprobs = (res as { logprobs?: { logprob: number }[] }).logprobs;
    const confidence = logprobs?.length ? Math.exp(logprobs.reduce((s, l) => s + l.logprob, 0) / logprobs.length) : null;
    return { text: res.text.trim(), confidence };
  } catch (e) {
    console.error("transcribe failed", (e as Error).message);
    return null;
  }
}

const SCAM_TYPES = [
  "job", "kyc", "customer_care", "investment", "upi_collect", "digital_arrest", "sextortion",
  "marketplace", "loan_app", "lottery", "hacking", "fake_profile", "harassment", "other",
] as const;

const nullable = (type: string) => ({ type: [type, "null"] });

const FACTS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["amount_inr", "payment_app", "platform", "date_iso", "day_part", "time_24h", "handle", "scam_type"],
  properties: {
    amount_inr: nullable("number"),
    payment_app: nullable("string"),
    platform: nullable("string"),
    date_iso: nullable("string"),
    day_part: { type: ["string", "null"], enum: ["morning", "afternoon", "evening", "night", null] },
    time_24h: nullable("string"),
    handle: nullable("string"),
    scam_type: { type: ["string", "null"], enum: [...SCAM_TYPES, null] },
  },
};

const FactsOut = z.object({
  amount_inr: z.number().positive().max(1e9).nullable(),
  payment_app: z.string().max(40).nullable(),
  platform: z.string().max(40).nullable(),
  date_iso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  day_part: z.enum(["morning", "afternoon", "evening", "night"]).nullable(),
  time_24h: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  handle: z.string().max(80).nullable(),
  scam_type: z.enum(SCAM_TYPES).nullable(),
});

export async function extractWithAI(text: string, today: string): Promise<Facts | null> {
  if (!aiEnabled()) return null;
  try {
    const res = await ai().responses.create({
      model: MODEL,
      input: [
        {
          role: "system",
          content:
            "You read short spoken reports of online fraud in India (English, Hindi, Hinglish, Devanagari). " +
            "Return only facts the speaker actually said. Use null when a fact is missing; never guess. " +
            `Today is ${today}; resolve words like aaj, kal, parso into dates. ` +
            "Amounts: convert hazaar, lakh, dedh, dhai into a number of rupees. Handles: UPI ID, phone number, account number or social profile, written exactly. " +
            "payment_app: the app or channel the money left through, such as PhonePe, Google Pay, Paytm, Bank transfer, Card. platform: where the contact began, such as Telegram, WhatsApp, Phone call.",
        },
        { role: "user", content: text.slice(0, 4000) },
      ],
      text: { format: { type: "json_schema", name: "facts", strict: true, schema: FACTS_SCHEMA } },
    });
    const parsed = FactsOut.safeParse(JSON.parse(res.output_text));
    if (!parsed.success) return null;
    const o = parsed.data;
    return {
      amount: o.amount_inr ?? undefined,
      app: o.payment_app ?? undefined,
      platform: o.platform ?? undefined,
      when: o.date_iso ? { date: o.date_iso, part: o.day_part ?? undefined, time: o.time_24h ?? undefined } : undefined,
      handle: o.handle ?? undefined,
      scamType: (o.scam_type ?? undefined) as ScamType | undefined,
    };
  } catch (e) {
    console.error("extract failed", (e as Error).message);
    return null;
  }
}

export async function draftWithAI(input: {
  lang: Lang;
  story: string;
  confirmed: Record<string, string>;
  typeLabel: string;
  sections: string;
  onBehalf?: string;
}): Promise<string | null> {
  if (!aiEnabled()) return null;
  try {
    const res = await ai().responses.create({
      model: MODEL,
      input: [
        {
          role: "system",
          content:
            `Write a short, formal cyber fraud complaint for Indian police, in ${input.lang === "hi" ? "simple Hindi (Devanagari)" : "plain English"}. ` +
            "Use only the confirmed facts given. Do not add facts, names, amounts or legal sections. " +
            "Start with a one-line subject. Then 2 short paragraphs: what happened, then what the citizen asks (hold the money at the receiving bank, investigate). " +
            "End with exactly this line: 'Reference sections: <sections>' using the sections provided. Under 170 words.",
        },
        {
          role: "user",
          content: JSON.stringify({
            type: input.typeLabel,
            confirmed_facts: input.confirmed,
            citizen_words: input.story.slice(0, 2000),
            sections: input.sections,
            filed_on_behalf: input.onBehalf ?? null,
          }),
        },
      ],
    });
    const out = res.output_text.trim();
    return out.length > 40 ? out : null;
  } catch (e) {
    console.error("draft failed", (e as Error).message);
    return null;
  }
}

const RECEIPT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["utr", "amount_inr", "date_iso", "payee"],
  properties: {
    utr: nullable("string"),
    amount_inr: nullable("number"),
    date_iso: nullable("string"),
    payee: nullable("string"),
  },
};

export async function readReceiptWithAI(dataUrl: string) {
  if (!aiEnabled()) return null;
  try {
    const res = await ai().responses.create({
      model: MODEL,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: "This is a payment screenshot from India. Read the 12-digit UTR or RRN, the amount in rupees, the date (yyyy-mm-dd) and the payee UPI ID or name. Use null for anything not visible.",
            },
            { type: "input_image", image_url: dataUrl, detail: "auto" },
          ],
        },
      ],
      text: { format: { type: "json_schema", name: "receipt", strict: true, schema: RECEIPT_SCHEMA } },
    });
    const o = JSON.parse(res.output_text) as { utr: string | null; amount_inr: number | null; date_iso: string | null; payee: string | null };
    const utr = o.utr?.replace(/\D/g, "");
    return {
      utr: utr && utr.length === 12 ? utr : undefined,
      amount: o.amount_inr ?? undefined,
      date: o.date_iso ?? undefined,
      payee: o.payee ?? undefined,
    };
  } catch (e) {
    console.error("receipt failed", (e as Error).message);
    return null;
  }
}

export async function speakWithAI(text: string, lang: Lang): Promise<ArrayBuffer | null> {
  if (!aiEnabled()) return null;
  try {
    const res = await ai().audio.speech.create({
      model: TTS_MODEL,
      voice: TTS_VOICE,
      input: text.slice(0, 600),
      response_format: "mp3",
      instructions:
        lang === "hi"
          ? "Speak natural Hindi with a warm, calm Indian voice, at a slightly slow pace. The listener may be upset after losing money."
          : "Speak Indian English with a warm, calm voice, at a slightly slow pace. The listener may be upset after losing money. Read numbers clearly.",
    });
    return await res.arrayBuffer();
  } catch (e) {
    console.error("speak failed", (e as Error).message);
    return null;
  }
}
