import type { VoiceLang } from "./types";

export interface VoiceLanguage {
  code: VoiceLang;
  /** Name in its own script. */
  native: string;
  english: string;
  /** BCP-47 tag for browser speech recognition and voices. */
  bcp47: string;
  /** "Tell us what happened" in that language, for the home page. */
  hello: string;
  /** Written right to left. */
  rtl?: boolean;
}

export const VOICE_LANGS: VoiceLanguage[] = [
  { code: "hi", native: "हिंदी", english: "Hindi", bcp47: "hi-IN", hello: "बोलिए क्या हुआ" },
  { code: "en", native: "English", english: "English", bcp47: "en-IN", hello: "Say what happened" },
  { code: "bn", native: "বাংলা", english: "Bengali", bcp47: "bn-IN", hello: "বলুন কী হয়েছে" },
  { code: "ta", native: "தமிழ்", english: "Tamil", bcp47: "ta-IN", hello: "என்ன நடந்தது சொல்லுங்கள்" },
  { code: "te", native: "తెలుగు", english: "Telugu", bcp47: "te-IN", hello: "ఏం జరిగిందో చెప్పండి" },
  { code: "mr", native: "मराठी", english: "Marathi", bcp47: "mr-IN", hello: "काय झालं ते सांगा" },
  { code: "gu", native: "ગુજરાતી", english: "Gujarati", bcp47: "gu-IN", hello: "શું થયું તે કહો" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada", bcp47: "kn-IN", hello: "ಏನಾಯಿತು ಹೇಳಿ" },
  { code: "ml", native: "മലയാളം", english: "Malayalam", bcp47: "ml-IN", hello: "എന്താണ് സംഭവിച്ചത് എന്ന് പറയൂ" },
  { code: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi", bcp47: "pa-IN", hello: "ਦੱਸੋ ਕੀ ਹੋਇਆ" },
  { code: "or", native: "ଓଡ଼ିଆ", english: "Odia", bcp47: "or-IN", hello: "କ'ଣ ହେଲା କୁହନ୍ତୁ" },
  { code: "ur", native: "اردو", english: "Urdu", bcp47: "ur-IN", hello: "بتائیے کیا ہوا", rtl: true },
  { code: "as", native: "অসমীয়া", english: "Assamese", bcp47: "as-IN", hello: "কি হ'ল কওক" },
];

export const VOICE_CODES = VOICE_LANGS.map((l) => l.code);

export function voiceLang(code: string | null | undefined): VoiceLanguage {
  return VOICE_LANGS.find((l) => l.code === code) ?? VOICE_LANGS[1];
}

/** English and Hindi lines are written by hand; other languages are translated on the server. */
export const needsTranslation = (code: VoiceLang) => code !== "en" && code !== "hi";
