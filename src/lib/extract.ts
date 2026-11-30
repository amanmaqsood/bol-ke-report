import { findNumbers, tokenize, toAsciiDigits } from "./numbers";
import { latinHandle } from "./translit";
import type { Category, DayPart, Facts, ScamType, When } from "./types";

// Rule-based reading of a spoken story. It runs on every request, with or
// without an AI key, so the report never depends on a model being available.

const APPS: [RegExp, string][] = [
  [/phone\s?pe|फोन\s?पे|फ़ोनपे|फोनपे/i, "PhonePe"],
  [/google\s?pay|g\s?pay|gpay|जी\s?पे|गूगल\s?पे/i, "Google Pay"],
  [/paytm|pay\s?tm|पेटीएम/i, "Paytm"],
  [/\bbhim\b|भीम/i, "BHIM"],
  [/amazon\s?pay|अमेज़न\s?पे/i, "Amazon Pay"],
  [/\bcred\b/i, "CRED"],
  [/whats\s?app\s?pay/i, "WhatsApp Pay"],
  [/\b(neft|imps|rtgs|net\s?banking|bank\s?transfer)\b|नेट\s?बैंकिंग/i, "Bank transfer"],
  [/\b(credit|debit)\s?card\b|\bcard\b|कार्ड/i, "Card"],
  [/\bupi\b|यूपीआई/i, "UPI"],
];

const PLATFORMS: [RegExp, string][] = [
  [/telegram|टेलीग्राम/i, "Telegram"],
  [/whats\s?app(?!\s?pay)|व्हाट्सएप|व्हाट्सऐप/i, "WhatsApp"],
  [/instagram|\binsta\b|इंस्टाग्राम/i, "Instagram"],
  [/facebook|\bfb\b|फेसबुक/i, "Facebook"],
  [/\bolx\b|ओएलएक्स/i, "OLX"],
  [/quikr/i, "Quikr"],
  [/youtube|यूट्यूब/i, "YouTube"],
  [/linkedin/i, "LinkedIn"],
  [/video\s?call|वीडियो\s?कॉल/i, "Video call"],
  [/\b(phone|fon)\s?call\b|\bcall\b|कॉल|फोन आया|phone aaya|phone aya/i, "Phone call"],
  [/\bsms\b|\bmessage\b|मैसेज/i, "SMS"],
  [/\bemail\b|\bmail\b|ईमेल/i, "Email"],
  [/\bwebsite\b|\blink\b|लिंक|\bapp\b/i, "Website or app"],
];

const SCAMS: [RegExp, ScamType][] = [
  [/digital\s?arrest|\bcbi\b|\bed\b officer|customs|narcotics|drugs?\s?(parcel)?|parcel.*(police|drugs)|police\s?(officer)?\s?(ban|bankar|call)|arrest/i, "digital_arrest"],
  [/video\s?call.*(record|blackmail|viral)|blackmail|nude|morph|viral\s?kar|sextortion|ब्लैकमेल/i, "sextortion"],
  [/\bjob\b|naukri|नौकरी|\btask\b|part\s?time|work\s?from\s?home|rating|review\s?(task|de)|like\s?kar|जॉब/i, "job"],
  [/\bkyc\b|केवाईसी|account\s?(band|block|freeze)|sim\s?(band|block)|pan\s?(card)?\s?update/i, "kyc"],
  [/customer\s?care|helpline\s?number|refund|courier|support\s?number|कस्टमर\s?केयर/i, "customer_care"],
  [/invest|trading|\bstock|share\s?market|crypto|\bipo\b|double|profit|return|निवेश|ट्रेडिंग/i, "investment"],
  [/collect\s?request|request\s?(bheji|aayi|aai|accept|भेजी|आई)|(pin|पिन)\s?(daala|dala|daal|डाला|डाल)|scan\s?(kiya|karo|the)?\s?qr|\bqr\b|paise\s?(milenge|receive)|पैसे मिलेंगे/i, "upi_collect"],
  [/\bolx\b|quikr|marketplace|army\s?(officer|man|wala)|bech\s?raha|selling|buyer|advance\s?(payment|diya)/i, "marketplace"],
  [/loan\s?app|instant\s?loan|recovery\s?agent|\bloan\b|लोन/i, "loan_app"],
  [/lottery|prize|\bkbc\b|lucky\s?draw|gift\s?(card|jeeta)|इनाम|लॉटरी/i, "lottery"],
  [/hack|password\s?(badal|change)|account\s?(chala|le)\s?gaya|login\s?nahi|हैक/i, "hacking"],
  [/fake\s?(profile|id|account)|meri\s?photo|my\s?photos?|naqli|नकली\s?(प्रोफाइल|आईडी)/i, "fake_profile"],
  [/harass|gaali|threat|dhamki|stalk|pareshan|परेशान|धमकी/i, "harassment"],
];

const OTHER_TYPES = new Set<ScamType>(["hacking", "fake_profile", "harassment", "sextortion"]);

const MONEY_CUES = new Set([
  "₹", "rs", "rs.", "inr", "rupaye", "rupay", "rupees", "rupee", "rupaiye", "रुपये", "रुपए", "रूपए",
  "bhej", "bheje", "bheja", "bhejdiye", "diye", "diya", "gaye", "gaya", "kat", "kate", "kaat", "debit",
  "debited", "sent", "paid", "pay", "transfer", "transferred", "lost", "भेजे", "भेज", "दिए", "गए", "कटे",
]);

const TIME_CUES = new Set(["baje", "bje", "बजे", "am", "pm", "o'clock", "oclock", "minute", "min", "ghante", "din", "days", "day", "saal", "years"]);

/** Converts spoken UPI IDs: "rahul dot k at the rate ybl" becomes "rahul.k@ybl". */
export function normaliseSpokenHandle(text: string): string {
  return text
    .replace(/\s*(at\s?the\s?rate(\s?of)?|एट\s?द\s?रेट|ऐट\s?द\s?रेट)\s*/giu, "@")
    .replace(/([\p{L}\p{M}\d])\s+(dot|डॉट)\s+([\p{L}\p{M}\d])/giu, "$1.$3");
}

export function findHandle(text: string): string | undefined {
  const t = normaliseSpokenHandle(toAsciiDigits(text));
  const upi = t.match(/\b[a-z0-9][a-z0-9._-]{1,63}@[a-z]{2,30}\b(?!\.)/i);
  if (upi && !/[\u0900-\u097F]\s*\.?\s*$/.test(t.slice(0, upi.index))) return upi[0].toLowerCase();
  // A handle written partly in Devanagari, like "राहुल . के@ybl".
  const deva = t.match(/([\p{L}\p{M}\d_-]+(?:\s*\.\s*[\p{L}\p{M}\d_-]+)*)\s*@\s*([\p{L}\p{M}]{2,30})/u);
  if (deva) {
    const h = latinHandle(`${deva[1]}@${deva[2]}`);
    if (h) return h;
  }
  if (upi) return upi[0].toLowerCase();
  const phone = t.replace(/(\d)[\s-](?=\d)/g, "$1").match(/(?:\+?91)?([6-9]\d{9})(?!\d)/);
  if (phone) return "+91 " + phone[1].slice(0, 5) + " " + phone[1].slice(5);
  const acct = t.match(/\b(?:account|a\/c|khata|खाता)\D{0,12}(\d{9,18})\b/i);
  if (acct) return "A/c " + acct[1];
  const profile = t.match(/(?:^|\s)@([a-z0-9._]{3,30})\b/i);
  if (profile) return "@" + profile[1].toLowerCase();
  return undefined;
}

export function findAmount(text: string): number | undefined {
  const tokens = tokenize(normaliseSpokenHandle(text));
  const matches = findNumbers(normaliseSpokenHandle(text)).filter((m) => {
    if (m.value <= 0 || m.value > 100000000) return false;
    if (m.digitsOnly && m.digitLength >= 10) return false; // phone, UTR or account
    const after = tokens[m.end + 1];
    const before = tokens[m.start - 1];
    if (after && TIME_CUES.has(after)) return false;
    if (before && /^(at|around|kareeb)$/.test(before) && m.value <= 12) return false;
    if (m.digitsOnly && m.value >= 2000 && m.value <= 2035 && before && /^(in|saal|year|सन)$/.test(before)) return false;
    return true;
  });
  if (!matches.length) return undefined;

  const near = (m: (typeof matches)[number]) => {
    for (let k = Math.max(0, m.start - 3); k <= Math.min(tokens.length - 1, m.end + 3); k++) {
      if (MONEY_CUES.has(tokens[k])) return true;
    }
    return false;
  };
  const cued = matches.filter(near);
  const pool = cued.length ? cued : matches.filter((m) => m.value >= 10);
  if (!pool.length) return undefined;
  // When people correct themselves the last amount wins; otherwise the largest.
  return cued.length ? cued[cued.length - 1].value : Math.max(...pool.map((m) => m.value));
}

function firstMatch<T>(text: string, table: [RegExp, T][]): T | undefined {
  for (const [re, v] of table) if (re.test(text)) return v;
  return undefined;
}

export function findApp(text: string) {
  return firstMatch(text, APPS);
}

export function findPlatform(text: string) {
  return firstMatch(text, PLATFORMS);
}

export function findScamType(text: string): ScamType | undefined {
  return firstMatch(text, SCAMS);
}

const WEEKDAYS: [RegExp, number][] = [
  [/\b(sunday|ravivar|itwar)\b|रविवार|इतवार/i, 0],
  [/\b(monday|somvar)\b|सोमवार/i, 1],
  [/\b(tuesday|mangalvar)\b|मंगलवार/i, 2],
  [/\b(wednesday|budhvar)\b|बुधवार/i, 3],
  [/\b(thursday|guruvar|brihaspativar)\b|गुरुवार/i, 4],
  [/\b(friday|shukravar)\b|शुक्रवार/i, 5],
  [/\b(saturday|shanivar)\b|शनिवार/i, 6],
];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function iso(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function findWhen(text: string, now = new Date()): When | undefined {
  const t = toAsciiDigits(text).toLowerCase();
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let date: Date | undefined;

  const ago = t.match(/(\d+|ek|do|teen|char|paanch)\s*(din|days?)\s*(pehle|pahle|ago|पहले)/);
  const smallWords: Record<string, number> = { ek: 1, do: 2, teen: 3, char: 4, paanch: 5 };
  if (ago) {
    const n = /\d/.test(ago[1]) ? parseInt(ago[1], 10) : smallWords[ago[1]];
    date = new Date(day);
    date.setDate(day.getDate() - n);
  } else if (/\b(parso|parson)\b|परसों|day before yesterday/.test(t)) {
    date = new Date(day);
    date.setDate(day.getDate() - 2);
  } else if (/\b(kal|yesterday|kal raat)\b|कल/.test(t)) {
    // In a report, "kal" is nearly always the past.
    date = new Date(day);
    date.setDate(day.getDate() - 1);
  } else if (/\b(aaj|aj|today|abhi|just now|thodi der pehle)\b|आज|अभी/.test(t)) {
    date = new Date(day);
  } else {
    const explicit = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s*)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/);
    const slash = t.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
    if (explicit) {
      const m = MONTHS.indexOf(explicit[2]);
      date = new Date(day.getFullYear(), m, parseInt(explicit[1], 10));
      if (date > day) date.setFullYear(day.getFullYear() - 1);
    } else if (slash) {
      const d = parseInt(slash[1], 10);
      const m = parseInt(slash[2], 10) - 1;
      let y = slash[3] ? parseInt(slash[3], 10) : day.getFullYear();
      if (y < 100) y += 2000;
      if (m >= 0 && m < 12 && d >= 1 && d <= 31) date = new Date(y, m, d);
    } else {
      for (const [re, wd] of WEEKDAYS) {
        if (re.test(t)) {
          date = new Date(day);
          const diff = (day.getDay() - wd + 7) % 7 || 7;
          date.setDate(day.getDate() - diff);
          break;
        }
      }
    }
  }

  let part: DayPart | undefined;
  if (/subah|morning|सुबह/.test(t)) part = "morning";
  else if (/dopahar|dopehar|afternoon|दोपहर/.test(t)) part = "afternoon";
  else if (/shaam|sham|evening|शाम/.test(t)) part = "evening";
  else if (/raat|night|रात/.test(t)) part = "night";

  let time: string | undefined;
  const clock = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|baje|bje|बजे)\b/);
  if (clock) {
    let h = parseInt(clock[1], 10);
    const min = clock[2] ? parseInt(clock[2], 10) : 0;
    if (clock[3] === "pm" && h < 12) h += 12;
    if (clock[3] === "am" && h === 12) h = 0;
    if (/baje|bje|बजे/.test(clock[3]) && (part === "afternoon" || part === "evening" || part === "night") && h < 12) h += 12;
    if (h <= 23 && min <= 59) time = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }

  if (!date && !part && !time) return undefined;
  return { date: iso(date ?? day), part, time };
}

export function guessCategory(text: string, scamType?: ScamType): Category {
  if (scamType && OTHER_TYPES.has(scamType) && findAmount(text) === undefined) return "other";
  return "money";
}

/** Reads every fact it can find. Fields it cannot find stay undefined. */
export function extractFacts(text: string, now = new Date()): Facts {
  const scamType = findScamType(text);
  return {
    amount: findAmount(text),
    app: findApp(text),
    platform: findPlatform(text),
    when: findWhen(text, now),
    handle: findHandle(text),
    scamType,
  };
}

/** Overwrites only the fields the new utterance actually mentions. */
export function mergeFacts(base: Facts, update: Facts | undefined | null): Facts {
  const out: Facts = { ...base };
  if (!update) return out;
  (Object.keys(update) as (keyof Facts)[]).forEach((k) => {
    const v = update[k];
    if (v !== undefined && v !== null && v !== "") (out as Record<string, unknown>)[k] = v;
  });
  return out;
}
