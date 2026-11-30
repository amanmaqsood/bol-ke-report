// UPI IDs are always Latin letters, but speech-to-text may write a Hindi
// speaker's "rahul dot k at the rate ybl" as "राहुल . के@ybl". This turns
// such a handle back into Latin: names are transliterated, and spoken letter
// names (के, बी, एल) become single letters.

const LETTER_NAMES: [string, string][] = [
  ["डब्ल्यू", "w"], ["डबल्यू", "w"], ["क्यू", "q"], ["एक्स", "x"], ["ज़ेड", "z"], ["जेड", "z"], ["वाई", "y"], ["आई", "i"],
  ["एच", "h"], ["एफ", "f"], ["एल", "l"], ["एम", "m"], ["एन", "n"], ["आर", "r"], ["एस", "s"],
  ["बी", "b"], ["सी", "c"], ["डी", "d"], ["जी", "g"], ["जे", "j"], ["के", "k"], ["पी", "p"], ["टी", "t"], ["वी", "v"],
  ["ए", "a"], ["ई", "e"], ["ओ", "o"], ["यू", "u"],
];

const CONS: Record<string, string> = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n",
  "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v",
  "श": "sh", "ष": "sh", "स": "s", "ह": "h", "क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f",
};
const VOWELS: Record<string, string> = { "अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au" };
const SIGNS: Record<string, string> = { "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };
const NASAL: Record<string, string> = { "ं": "n", "ँ": "n", "ः": "h" };

function letterNames(word: string): string | null {
  let i = 0;
  let out = "";
  while (i < word.length) {
    const hit = LETTER_NAMES.find(([n]) => word.startsWith(n, i));
    if (!hit) return null;
    out += hit[1];
    i += hit[0].length;
  }
  return out;
}

function translitWord(word: string): string {
  const chars = [...word.normalize("NFC")];
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    let c = chars[i];
    if (chars[i + 1] === "़") {
      c = c + "़";
      i++;
    }
    if (c in CONS) {
      out += CONS[c];
      const next = chars[i + 1];
      if (next && next in SIGNS) {
        out += SIGNS[next];
        i++;
      } else if (next === "्") {
        i++;
      } else if (next && (next in CONS || next in VOWELS) && i + 2 < chars.length) {
        out += "a"; // inherent vowel inside the word, dropped at the end
      }
    } else if (c in VOWELS) out += VOWELS[c];
    else if (c in NASAL) out += NASAL[c];
    else if (/[a-z0-9]/i.test(c)) out += c.toLowerCase();
  }
  return out;
}

function part(token: string): string {
  if (/^[a-z0-9_-]*$/i.test(token)) return token.toLowerCase();
  return letterNames(token) ?? translitWord(token);
}

/** "राहुल . के@वाईबीएल" becomes "rahul.k@ybl". Returns undefined if it cannot be made a valid handle. */
export function latinHandle(raw: string): string | undefined {
  const s = raw.replace(/\s+/g, "").replace(/(एटदरेट|ऐटदरेट)/g, "@").replace(/डॉट/g, ".");
  const at = s.indexOf("@");
  if (at < 1) return undefined;
  const local = s.slice(0, at).split(/([._-])/).map((t) => (/^[._-]$/.test(t) ? t : part(t))).join("");
  const psp = part(s.slice(at + 1));
  const handle = `${local}@${psp}`.replace(/\.{2,}/g, ".");
  return /^[a-z0-9][a-z0-9._-]{1,63}@[a-z]{2,30}$/.test(handle) ? handle : undefined;
}

export const isAsciiHandle = (h: string) => /^[\x20-\x7E]+$/.test(h);
