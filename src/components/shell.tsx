"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Type, Volume2, VolumeX } from "lucide-react";
import { useApp } from "./app-provider";
import { Mark, cn } from "./ui";

const NAV = [
  ["/report", "nav.report"],
  ["/radar", "nav.radar"],
  ["/playbook", "nav.playbook"],
  ["/reports", "nav.reports"],
  ["/help", "nav.help"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, simple, setSimple, voiceOn, setVoiceOn, ai } = useApp();
  const path = usePathname();

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="bg-ink-2 text-paper/80 text-[0.8rem]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5">
          <p className="truncate">{t("strip")}</p>
          <Link href="/whats-real" className="shrink-0 font-semibold text-saffron underline-offset-4 hover:underline">
            {t("strip.link")}
          </Link>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-paper backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label={t("brand")}>
            <span className="grid size-10 place-items-center rounded-xl bg-paper">
              <Mark className="size-8" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold tracking-tight">{t("brand")}</span>
              <span className="secondary hidden text-xs text-paper/60 sm:block">{t("brand.sub")}</span>
            </span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[0.95rem] font-medium text-paper/75 hover:bg-white/10 hover:text-paper",
                  path.startsWith(href) && "bg-white/10 text-paper",
                )}
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex rounded-full bg-white/10 p-0.5 text-sm font-semibold" role="group" aria-label="Language">
              {(["en", "hi"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={cn("min-h-9 rounded-full px-3", lang === l ? "bg-paper text-ink" : "text-paper/75")}
                >
                  {l === "en" ? "EN" : "हिं"}
                </button>
              ))}
            </div>
            <button
              onClick={() => setVoiceOn(!voiceOn)}
              aria-pressed={voiceOn}
              title={voiceOn ? t("voice.on") : t("voice.off")}
              className="grid size-10 place-items-center rounded-full text-paper/80 hover:bg-white/10"
            >
              {voiceOn ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
              <span className="sr-only">{voiceOn ? t("voice.on") : t("voice.off")}</span>
            </button>
            <button
              onClick={() => setSimple(!simple)}
              aria-pressed={simple}
              title={t("simple")}
              className={cn("grid size-10 place-items-center rounded-full hover:bg-white/10", simple ? "text-saffron" : "text-paper/80")}
            >
              <Type className="size-5" />
              <span className="sr-only">{t("simple")}</span>
            </button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden" aria-label="Main mobile">
          {NAV.map(([href, key]) => (
            <Link
              key={href}
              href={href}
              className={cn("shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-paper/75", path.startsWith(href) && "bg-white/10 text-paper")}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-16 bg-ink text-paper/70">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-paper">
              <span className="grid size-8 place-items-center rounded-lg bg-paper">
                <Mark className="size-6" />
              </span>
              <span className="font-bold">{t("brand")}</span>
            </div>
            <p className="mt-3 max-w-xl text-sm">{t("foot.proto")}</p>
            <p className="mt-1 text-xs text-paper/50">
              {ai === null ? "" : ai ? t("ai.on") : t("ai.off")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <a href="tel:1930" className="inline-flex items-center gap-2 rounded-full bg-sos px-4 py-2 font-semibold text-white">
              <Phone className="size-4" /> 1930
            </a>
            <Link href="/whats-real" className="rounded-full px-4 py-2 ring-1 ring-white/20 hover:bg-white/10">
              {t("foot.real")}
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
