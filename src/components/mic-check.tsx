"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, X } from "lucide-react";
import { useApp } from "./app-provider";
import { cn } from "./ui";

// Pick a microphone and see it respond before reporting. The choice is saved
// and used for recording. (Browser speech recognition always uses the default.)

export const MIC_KEY = "bkr.mic";

export function MicCheck({ className }: { className?: string }) {
  const { lang } = useApp();
  const hi = lang === "hi";
  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [chosen, setChosen] = useState("");
  const [level, setLevel] = useState(0);
  const [error, setError] = useState("");
  const stop = useRef<() => void>(() => {});

  useEffect(() => () => stop.current(), []);

  async function start(deviceId?: string) {
    stop.current();
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: deviceId ? { deviceId: { exact: deviceId } } : true });
      const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
      setDevices(list);
      const id = deviceId ?? stream.getAudioTracks()[0]?.getSettings().deviceId ?? "";
      setChosen(id);
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize);
      let raf = 0;
      const loop = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 10));
        raf = requestAnimationFrame(loop);
      };
      loop();
      stop.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
        setLevel(0);
      };
    } catch (e) {
      setError((e as Error).name === "NotAllowedError" ? (hi ? "माइक्रोफ़ोन की अनुमति नहीं मिली।" : "Microphone permission was blocked.") : hi ? "माइक्रोफ़ोन नहीं मिला।" : "No microphone found.");
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          void start(localStorage.getItem(MIC_KEY) || undefined);
        }}
        className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted ring-1 ring-line hover:bg-paper-2", className)}
      >
        <Mic className="size-4" /> {hi ? "माइक जाँचें" : "Test microphone"}
      </button>
    );
  }

  return (
    <div className={cn("relative mx-auto w-full max-w-md rounded-2xl bg-card p-4 text-left ring-1 ring-line", className)}>
      <button
        type="button"
        aria-label="Close"
        onClick={() => {
          stop.current();
          setOpen(false);
        }}
        className="absolute right-2 top-2 grid size-8 place-items-center rounded-full hover:bg-paper-2"
      >
        <X className="size-4" />
      </button>
      <p className="text-sm font-semibold">{hi ? "कुछ बोलिए। बार हिलना चाहिए।" : "Say something. The bar should move."}</p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-paper-2">
        <div className={cn("h-full rounded-full transition-[width] duration-75", level > 0.15 ? "bg-mint" : "bg-saffron")} style={{ width: `${Math.max(3, level * 100)}%` }} />
      </div>
      {error && <p className="mt-2 text-sm text-sos">{error}</p>}
      {devices.length > 0 && (
        <label className="mt-3 block text-sm">
          <span className="text-muted">{hi ? "माइक्रोफ़ोन" : "Microphone"}</span>
          <select
            value={chosen}
            onChange={(e) => {
              localStorage.setItem(MIC_KEY, e.target.value);
              void start(e.target.value);
            }}
            className="mt-1 w-full rounded-xl bg-paper px-3 py-2 ring-1 ring-line"
          >
            {devices.map((d, i) => (
              <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
