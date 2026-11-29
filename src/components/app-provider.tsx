"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { translate, type Key } from "@/lib/i18n";
import type { Lang, VoiceLang } from "@/lib/types";
import { VOICE_CODES } from "@/lib/languages";

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  pick: <T>(v: { en: T; hi: T }) => T;
  simple: boolean;
  setSimple: (v: boolean) => void;
  voiceOn: boolean;
  setVoiceOn: (v: boolean) => void;
  /** null while checking the server. */
  ai: boolean | null;
  /** The language the citizen speaks in (can differ from the interface language). */
  voiceLang: VoiceLang;
  setVoiceLang: (l: VoiceLang) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [simple, setSimpleState] = useState(false);
  const [voiceOn, setVoiceState] = useState(true);
  const [ai, setAi] = useState<boolean | null>(null);
  const [voiceLang, setVoiceLangState] = useState<VoiceLang>("en");

  useEffect(() => {
    const l = localStorage.getItem("bkr.lang");
    if (l === "hi" || l === "en") setLangState(l);
    const vl = localStorage.getItem("bkr.voice-lang") as VoiceLang | null;
    setVoiceLangState(vl && VOICE_CODES.includes(vl) ? vl : l === "hi" ? "hi" : "en");
    setSimpleState(localStorage.getItem("bkr.simple") === "1");
    setVoiceState(localStorage.getItem("bkr.voice") !== "0");
    fetch("/api/status")
      .then((r) => r.json())
      .then((d: { ai: boolean }) => setAi(Boolean(d.ai)))
      .catch(() => setAi(false));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
    document.documentElement.dataset.simple = simple ? "1" : "0";
  }, [lang, simple]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("bkr.lang", l);
    // Switching the interface also switches the speaking language, unless a regional one was chosen.
    setVoiceLangState((v) => {
      const next = v === "en" || v === "hi" ? l : v;
      localStorage.setItem("bkr.voice-lang", next);
      return next;
    });
  }, []);
  const setVoiceLang = useCallback((v: VoiceLang) => {
    setVoiceLangState(v);
    localStorage.setItem("bkr.voice-lang", v);
  }, []);
  const setSimple = useCallback((v: boolean) => {
    setSimpleState(v);
    localStorage.setItem("bkr.simple", v ? "1" : "0");
  }, []);
  const setVoiceOn = useCallback((v: boolean) => {
    setVoiceState(v);
    localStorage.setItem("bkr.voice", v ? "1" : "0");
    if (!v) window.speechSynthesis?.cancel();
  }, []);

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      pick: (v) => v[lang],
      simple,
      setSimple,
      voiceOn,
      setVoiceOn,
      ai,
      voiceLang,
      setVoiceLang,
    }),
    [lang, setLang, simple, setSimple, voiceOn, setVoiceOn, ai, voiceLang, setVoiceLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside AppProvider");
  return v;
}
