"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { redactSecrets, type SecretKind } from "@/lib/sensitive";
import type { VoiceLang } from "@/lib/types";
import { voiceLang } from "@/lib/languages";

// One hook for listening and speaking.
// Listening: with a server key, the mic is recorded and sent for
// transcription; without one, the browser's own speech recognition is used.
// Either way the hook measures loudness so it can stop on silence, warn
// about noise, and drive the on-screen orb.

export type VoiceState = "idle" | "listening" | "processing" | "speaking";
export type VoiceError = "denied" | "unsupported" | "quiet" | "noisy" | "failed";

export interface Heard {
  text: string;
  secrets: SecretKind[];
  confidence: number | null;
}

const MAX_SECONDS = 90;
const SILENCE_MS = 2200;
const NO_SPEECH_MS = 9000;

type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function speechRecognitionCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickMime() {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]) if (MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

export function useVoice({ lang, ai, voiceOn }: { lang: VoiceLang; ai: boolean | null; voiceOn: boolean }) {
  const [state, setState] = useState<VoiceState>("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [interim, setInterim] = useState("");

  const stopRef = useRef<(() => void) | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakToken = useRef(0);

  useEffect(() => () => {
    cleanupRef.current?.();
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
  }, []);

  /** Opens the mic and measures loudness. Calls back on silence or limits. */
  const meter = useCallback(async (onEnd: (why: "silence" | "limit" | "nospeech" | "noisy") => void) => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("bkr.mic") : null;
    const base = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    const stream = await navigator.mediaDevices
      .getUserMedia({ audio: saved ? { ...base, deviceId: { exact: saved } } : base })
      // A saved microphone that was unplugged falls back to the default one.
      .catch(() => navigator.mediaDevices.getUserMedia({ audio: base }));
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    src.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const started = performance.now();
    let floor = 0;
    let floorSamples = 0;
    let spoke = false;
    let lastLoud = started;
    let raf = 0;
    let ended = false;

    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now();
      if (now - started < 400) {
        floor = (floor * floorSamples + rms) / ++floorSamples;
      }
      const threshold = Math.max(0.025, floor * 2.2);
      if (rms > threshold) {
        spoke = true;
        lastLoud = now;
      }
      setLevel(Math.min(1, rms * 9));
      setElapsed(Math.floor((now - started) / 1000));
      const finish = (why: "silence" | "limit" | "nospeech" | "noisy") => {
        if (ended) return;
        ended = true;
        onEnd(why);
      };
      if (now - started > MAX_SECONDS * 1000) finish("limit");
      else if (spoke && now - lastLoud > SILENCE_MS) finish("silence");
      else if (!spoke && now - started > NO_SPEECH_MS) finish(floor > 0.08 ? "noisy" : "nospeech");
      if (!ended) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return {
      stream,
      spoke: () => spoke,
      noisy: () => floor > 0.08,
      close: () => {
        ended = true;
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
        setLevel(0);
      },
    };
  }, []);

  const listenWithServer = useCallback(async (): Promise<Heard> => {
    return new Promise<Heard>(async (resolve, reject) => {
      let m: Awaited<ReturnType<typeof meter>>;
      const chunks: Blob[] = [];
      // eslint-disable-next-line prefer-const -- assigned once the mic is open; the meter callback reads it later
      let recorder: MediaRecorder;
      let reason: "silence" | "limit" | "nospeech" | "noisy" | "manual" = "manual";
      try {
        m = await meter((why) => {
          reason = why;
          if (recorder.state !== "inactive") recorder.stop();
        });
      } catch (e) {
        reject((e as Error).name === "NotAllowedError" ? "denied" : "unsupported");
        return;
      }
      const mime = pickMime();
      recorder = new MediaRecorder(m.stream, mime ? { mimeType: mime } : undefined);
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.onstop = async () => {
        const spoke = m.spoke();
        const noisy = m.noisy();
        m.close();
        cleanupRef.current = null;
        stopRef.current = null;
        if (reason === "nospeech" || (!spoke && reason !== "manual")) return reject("quiet");
        if (reason === "noisy") return reject("noisy");
        setState("processing");
        const type = recorder.mimeType || "audio/webm";
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const fd = new FormData();
        fd.append("audio", new File(chunks, `speech.${ext}`, { type }));
        fd.append("lang", lang);
        try {
          const r = await fetch("/api/transcribe", { method: "POST", body: fd });
          if (!r.ok) return reject("failed");
          const d = (await r.json()) as { text: string; confidence: number | null; secrets: SecretKind[] };
          if (!d.text?.trim()) return reject(noisy ? "noisy" : "quiet");
          resolve({ text: d.text, secrets: d.secrets ?? [], confidence: d.confidence });
        } catch {
          reject("failed");
        }
      };
      stopRef.current = () => recorder.state !== "inactive" && recorder.stop();
      cleanupRef.current = () => {
        if (recorder.state !== "inactive") recorder.stop();
        m.close();
      };
      recorder.start(250);
    });
  }, [lang, meter]);

  const listenWithBrowser = useCallback(async (): Promise<Heard> => {
    const Ctor = speechRecognitionCtor();
    if (!Ctor) throw "unsupported" as VoiceError;
    return new Promise<Heard>((resolve, reject) => {
      const rec = new Ctor();
      rec.lang = voiceLang(lang).bcp47;
      rec.interimResults = true;
      rec.continuous = true;
      let finalText = "";
      let conf: number[] = [];
      let settled = false;
      let m: Awaited<ReturnType<typeof meter>> | null = null;

      const finish = (err?: VoiceError) => {
        if (settled) return;
        settled = true;
        m?.close();
        try {
          rec.stop();
        } catch {}
        stopRef.current = null;
        cleanupRef.current = null;
        setInterim("");
        const text = finalText.trim();
        if (err && !text) return reject(err);
        if (!text) return reject("quiet");
        const red = redactSecrets(text);
        resolve({ text: red.text, secrets: red.found, confidence: conf.length ? conf.reduce((a, b) => a + b, 0) / conf.length : null });
      };

      rec.onresult = (e) => {
        let live = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) {
            finalText += " " + r[0].transcript;
            if (r[0].confidence) conf.push(r[0].confidence);
          } else live += r[0].transcript;
        }
        setInterim((finalText + " " + live).trim());
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") finish("denied");
        else if (e.error === "no-speech") finish("quiet");
        else if (e.error === "audio-capture") finish("denied");
        else if (e.error !== "aborted") finish("failed");
      };
      rec.onend = () => finish();
      stopRef.current = () => finish();
      cleanupRef.current = () => {
        settled = true;
        m?.close();
        rec.abort();
      };
      try {
        rec.start();
      } catch {
        return reject("unsupported");
      }
      // The meter only drives the orb and the silence timer here.
      meter((why) => finish(why === "noisy" ? "noisy" : why === "nospeech" ? "quiet" : undefined))
        .then((mm) => {
          if (settled) mm.close();
          else m = mm;
        })
        .catch(() => {});
      conf = [];
    });
  }, [lang, meter]);

  const listen = useCallback(async (): Promise<Heard> => {
    cleanupRef.current?.();
    speakToken.current++;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setElapsed(0);
    setInterim("");
    setState("listening");
    try {
      const canRecord = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
      if (ai && canRecord) return await listenWithServer();
      if (speechRecognitionCtor()) return await listenWithBrowser();
      if (canRecord && ai !== false) return await listenWithServer();
      throw "unsupported";
    } finally {
      setState("idle");
      setLevel(0);
    }
  }, [ai, listenWithBrowser, listenWithServer]);

  const stop = useCallback(() => stopRef.current?.(), []);

  const speakBrowser = (text: string) =>
    new Promise<void>((resolve) => {
      const synth = window.speechSynthesis;
      if (!synth) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      const want = voiceLang(lang).bcp47;
      const voices = synth.getVoices();
      u.voice = voices.find((v) => v.lang === want) ?? voices.find((v) => v.lang.startsWith(lang)) ?? null;
      u.lang = want;
      u.rate = 0.95;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      synth.speak(u);
    });

  /** Speaks lines one after another. onLine fires as each line starts. */
  const speak = useCallback(
    async (lines: string | string[], onLine?: (i: number) => void) => {
      const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
      const token = ++speakToken.current;
      if (!voiceOn) {
        for (let i = 0; i < list.length; i++) {
          if (token !== speakToken.current) return;
          onLine?.(i);
          await new Promise((r) => setTimeout(r, 650));
        }
        onLine?.(-1);
        return;
      }
      setState("speaking");
      // Fetch every line at once so playback has no gaps.
      const audio = ai
        ? list.map((text) =>
            fetch("/api/speak", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, lang }) })
              .then((r) => (r.ok ? r.blob() : null))
              .catch(() => null),
          )
        : [];
      for (let i = 0; i < list.length; i++) {
        if (token !== speakToken.current) break;
        onLine?.(i);
        const blob = ai ? await audio[i] : null;
        if (token !== speakToken.current) break;
        if (blob) {
          await new Promise<void>((resolve) => {
            const el = new Audio(URL.createObjectURL(blob));
            audioRef.current = el;
            el.onended = () => resolve();
            el.onerror = () => resolve();
            el.play().catch(() => speakBrowser(list[i]).then(resolve));
          });
        } else {
          await speakBrowser(list[i]);
        }
      }
      if (token === speakToken.current) {
        onLine?.(-1);
        setState("idle");
      }
    },
    // speakBrowser closes over lang only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ai, lang, voiceOn],
  );

  const hush = useCallback(() => {
    speakToken.current++;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setState((s) => (s === "speaking" ? "idle" : s));
  }, []);

  return { state, level, elapsed, interim, listen, stop, speak, hush, maxSeconds: MAX_SECONDS };
}
