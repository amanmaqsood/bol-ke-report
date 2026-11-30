// Reads amounts the way people in India say them: "18000", "18,000", "18k",
// "atharah hazaar", "dedh lakh", "saade teen hazaar", "अठारह हज़ार", "१८०००".

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

/** Romanised Hindi and English number words up to 99 (common spellings). */
const SMALL: Record<string, number> = {
  zero: 0, shunya: 0,
  ek: 1, one: 1, do: 2, two: 2, teen: 3, tin: 3, three: 3, char: 4, chaar: 4, four: 4,
  paanch: 5, panch: 5, five: 5, chhe: 6, chhah: 6, che: 6, chah: 6, six: 6,
  saat: 7, sat: 7, seven: 7, aath: 8, ath: 8, eight: 8, nau: 9, nine: 9,
  das: 10, dus: 10, ten: 10, gyarah: 11, gyaarah: 11, eleven: 11, barah: 12, baarah: 12, twelve: 12,
  terah: 13, thirteen: 13, chaudah: 14, fourteen: 14, pandrah: 15, pandra: 15, fifteen: 15,
  solah: 16, sixteen: 16, satrah: 17, satra: 17, seventeen: 17,
  atharah: 18, athaarah: 18, attharah: 18, athara: 18, eighteen: 18,
  unnis: 19, unees: 19, nineteen: 19, bees: 20, bis: 20, twenty: 20,
  ikkis: 21, bais: 22, baees: 22, teis: 23, tees: 30, chaubis: 24, pachchis: 25, pachis: 25, pachees: 25,
  chhabbis: 26, sattais: 27, atthais: 28, untis: 29, thirty: 30,
  paintis: 35, chalis: 40, chaalis: 40, forty: 40, paintalis: 45,
  pachas: 50, pachaas: 50, fifty: 50, pachpan: 55, saath: 60, sixty: 60,
  painsath: 65, sattar: 70, seventy: 70, pachhattar: 75, assi: 80, eighty: 80,
  pachasi: 85, nabbe: 90, ninety: 90, ninyanve: 99,
};

/** The same words in Devanagari. */
const SMALL_DEV: Record<string, number> = {
  "शून्य": 0, "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6,
  "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14,
  "पंद्रह": 15, "पन्द्रह": 15, "सोलह": 16, "सत्रह": 17, "अठारह": 18, "उन्नीस": 19, "बीस": 20,
  "पच्चीस": 25, "तीस": 30, "पैंतीस": 35, "चालीस": 40, "पचास": 50, "साठ": 60,
  "सत्तर": 70, "पचहत्तर": 75, "अस्सी": 80, "नब्बे": 90,
};

const MULTIPLIERS: Record<string, number> = {
  sau: 100, so: 100, hundred: 100, "सौ": 100,
  hazaar: 1000, hazar: 1000, hajar: 1000, hajaar: 1000, thousand: 1000, k: 1000,
  "हज़ार": 1000, "हजार": 1000,
  lakh: 100000, lac: 100000, lakhs: 100000, laakh: 100000, "लाख": 100000,
  crore: 10000000, karod: 10000000, karor: 10000000, "करोड़": 10000000, "करोड": 10000000,
};

/** Fractions spoken before a multiplier: "dedh lakh" is 1.5 lakh. */
const FRACTIONS: Record<string, number> = {
  dedh: 1.5, dhai: 2.5, dhaai: 2.5, "डेढ़": 1.5, "डेढ": 1.5, "ढाई": 2.5,
};

/** "saade teen" is 3.5: adds half to the next small number. */
const SAADE = new Set(["saade", "sadhe", "saadhe", "साढ़े", "साढे"]);

/** First code point of the digit zero in each Indian script. */
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66];

/** Turns Arabic-Indic (Urdu), Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam digits into 0-9. */
export function toAsciiDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0B66-\u0B6F\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F]/g, (d) => {
    const c = d.charCodeAt(0);
    const zero = ZEROS.find((z) => c >= z && c <= z + 9);
    return zero === undefined ? (DEVANAGARI_DIGITS[d] ?? d) : String(c - zero);
  });
}

export interface NumberMatch {
  value: number;
  /** Index of the first and last token in the token list. */
  start: number;
  end: number;
  /** True when the number was written as a plain digit string (no words). */
  digitsOnly: boolean;
  /** Length of the digit string, when digitsOnly. */
  digitLength: number;
}

export function tokenize(text: string): string[] {
  const clean = toAsciiDigits(text)
    .toLowerCase()
    // "18,000" and "1,20,000" become one number
    .replace(/(\d),(?=\d)/g, "$1")
    // "18k" becomes "18 k"
    .replace(/(\d)(k|l)\b/g, (_m, d, u) => `${d} ${u === "l" ? "lakh" : "k"}`)
    .replace(/₹/g, " ₹ ");
  return clean
    .split(/[\s,;:!?()"“”'’]+|(?<!\d)\.(?!\d)/u)
    .map((t) => t.replace(/^[.]+|[.]+$/g, ""))
    .filter(Boolean);
}

function smallValue(token: string): number | undefined {
  if (token in SMALL) return SMALL[token];
  if (token in SMALL_DEV) return SMALL_DEV[token];
  return undefined;
}

/**
 * Finds every number in the text, whether written in digits or spoken as words.
 * Word "do" is ambiguous in Hinglish ("bhej do" means "send it"), so it only
 * counts as 2 when a multiplier follows it.
 */
export function findNumbers(text: string): NumberMatch[] {
  const tokens = tokenize(text);
  const out: NumberMatch[] = [];
  let i = 0;
  while (i < tokens.length) {
    const start = i;
    let total = 0;
    let current = 0;
    let used = false;
    let digitsOnly = true;
    let digitLength = 0;
    let half = false;

    while (i < tokens.length) {
      const t = tokens[i];
      const next = tokens[i + 1];
      if (/^\d+(\.\d+)?$/.test(t)) {
        if (used && current !== 0 && !(t in MULTIPLIERS)) break;
        const v = parseFloat(t);
        current += half ? v + 0.5 : v;
        half = false;
        digitLength = t.replace(".", "").length;
        used = true;
        i++;
        continue;
      }
      if (SAADE.has(t)) {
        half = true;
        i++;
        continue;
      }
      if (t in FRACTIONS) {
        current += FRACTIONS[t];
        used = true;
        digitsOnly = false;
        i++;
        continue;
      }
      const sv = smallValue(t);
      if (sv !== undefined) {
        // "do" or "so" alone is usually a verb or filler, not a number.
        if ((t === "do" || t === "so") && !(next && next in MULTIPLIERS)) break;
        if (used && current >= 1 && current < 100 && sv < 10 && current % 10 === 0) {
          current += sv; // "twenty five"
        } else if (used && current !== 0 && sv >= 1) {
          if (current < 100) break; // two separate numbers
          current += sv;
        } else {
          current += half ? sv + 0.5 : sv;
        }
        half = false;
        used = true;
        digitsOnly = false;
        i++;
        continue;
      }
      if (t in MULTIPLIERS && used) {
        const m = MULTIPLIERS[t];
        if (t === "so" && current === 0) break;
        if (current === 0) current = 1;
        if (m === 100) {
          current *= 100;
        } else {
          total += current * m;
          current = 0;
        }
        digitsOnly = false;
        i++;
        continue;
      }
      break;
    }

    if (used) {
      const value = Math.round((total + current) * 100) / 100;
      out.push({ value, start, end: i - 1, digitsOnly, digitLength: digitsOnly ? digitLength : 0 });
    } else {
      i = start + 1;
    }
  }
  return out;
}

/** Formats rupees in the Indian grouping: 1,20,000. */
export function formatINR(value: number): string {
  return "₹" + Math.round(value).toLocaleString("en-IN");
}
