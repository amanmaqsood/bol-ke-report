"use client";
import { Languages } from "lucide-react";
import { useApp } from "./app-provider";
import { cn } from "./ui";
import { VOICE_LANGS } from "@/lib/languages";

/** Choose the language you will speak in. The app listens and answers in it. */
export function LanguagePicker({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { voiceLang, setVoiceLang, t } = useApp();
  return (
    <div className={cn("relative", className)}>
      <p className="mb-2 flex items-center justify-center gap-1.5 text-sm font-medium text-muted">
        <Languages className="size-4" /> {t("lang.speak")}
      </p>
      <div className={cn("flex flex-wrap justify-center gap-2", compact && "flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden")}>
        {VOICE_LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setVoiceLang(l.code)}
            aria-pressed={voiceLang === l.code}
            title={l.english}
            dir={l.rtl ? "rtl" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-[0.95rem] font-semibold ring-1 transition",
              voiceLang === l.code ? "bg-ink text-white ring-ink" : "bg-card/80 text-ink ring-line hover:bg-paper-2",
            )}
          >
            {l.native}
          </button>
        ))}
      </div>
    </div>
  );
}
