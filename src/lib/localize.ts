"use client";
import { needsTranslation } from "./languages";
import type { VoiceLang } from "./types";

// Spoken lines are written in English and Hindi. For other languages they are
// translated once on the server and cached here for the session.

const cache = new Map<string, string>();

export async function localizeLines(lines: string[], lang: VoiceLang): Promise<string[]> {
  if (!needsTranslation(lang) || !lines.length) return lines;
  const missing = lines.filter((l) => !cache.has(`${lang}|${l}`));
  if (missing.length) {
    try {
      const r = await fetch("/api/localize", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines: missing, lang }) });
      const j = (await r.json()) as { lines: string[]; translated: boolean };
      if (j.translated) missing.forEach((l, i) => cache.set(`${lang}|${l}`, j.lines[i] ?? l));
    } catch {
      /* fall back to the original lines */
    }
  }
  return lines.map((l) => cache.get(`${lang}|${l}`) ?? l);
}
