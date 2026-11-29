"use client";
import { Loader2, Mic, Square } from "lucide-react";
import type { VoiceState } from "@/hooks/use-voice";
import { cn } from "./ui";

export function VoiceOrb({
  state,
  level,
  elapsed,
  max,
  onPress,
  label,
  size = "lg",
}: {
  state: VoiceState;
  level: number;
  elapsed?: number;
  max?: number;
  onPress: () => void;
  label: string;
  size?: "lg" | "md";
}) {
  const big = size === "lg";
  const listening = state === "listening";
  const busy = state === "processing";
  return (
    <div className="relative grid place-items-center">
      {listening && (
        <>
          <span className={cn("orb-ring absolute rounded-full bg-saffron/35", big ? "size-40" : "size-24")} />
          <span className={cn("orb-ring absolute rounded-full bg-mint/25 [animation-delay:1.1s]", big ? "size-40" : "size-24")} />
        </>
      )}
      <button
        type="button"
        onClick={onPress}
        disabled={busy}
        aria-label={label}
        aria-pressed={listening}
        style={{ ["--level" as string]: listening ? level : 0 }}
        className={cn(
          "orb cta-gradient relative grid place-items-center rounded-full text-white shadow-[var(--shadow-cta)] transition",
          big ? "size-40" : "size-24",
          !listening && "hover:brightness-105",
          busy && "!bg-none bg-paper-2 text-ink",
        )}
      >
        <span className="absolute inset-2 rounded-full ring-2 ring-white/25" />
        {busy ? (
          <Loader2 className={cn("animate-spin", big ? "size-12" : "size-8")} />
        ) : listening ? (
          <Square className={cn("fill-white", big ? "size-10" : "size-7")} />
        ) : (
          <Mic className={cn(big ? "size-14" : "size-9")} strokeWidth={2.2} />
        )}
      </button>
      {listening && max ? (
        <div className="mt-4 flex items-center gap-2 font-mono text-sm text-current" aria-live="off">
          <span className="size-2 animate-pulse rounded-full bg-sos" />
          {String(Math.floor((elapsed ?? 0) / 60)).padStart(1, "0")}:{String((elapsed ?? 0) % 60).padStart(2, "0")}
          <span className="opacity-50">/ 1:30</span>
        </div>
      ) : null}
    </div>
  );
}

export function SpeakingBars({ active }: { active: boolean }) {
  return (
    <span className="inline-flex h-4 items-end gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn("w-1 rounded-full bg-saffron", active ? "speaking-bar" : "h-1.5")}
          style={{ height: active ? "100%" : undefined, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
