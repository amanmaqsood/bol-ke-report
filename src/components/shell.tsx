"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Type, Volume2, VolumeX } from "lucide-react";
import { useApp } from "./app-provider";
import { Mark, cn } from "./ui";

const NAV = [
  ["/", "nav.home"],
  ["/report", "nav.report"],
  ["/check", "nav.check"],
  ["/radar", "nav.radar"],
  ["/playbook", "nav.playbook"],
  ["/reports", "nav.reports"],
  ["/help", "nav.help"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, simple, setSimple, voiceOn, setVoiceOn, ai } = useApp();
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-card focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="border-b border-line bg-paper-2/70 text-[0.78rem] text-muted print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-1.5">
          <p className="truncate">{t("strip")}</p>
          <Link href="/whats-real" className="shrink-0 font-semibold text-saffron-deep hover:underline">
            {t("strip.link")}
          </Link>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-5">
          <Link href="/" className="flex items-center gap-2.5" aria-label={t("brand")}>
            <Mark className="size-8" />
            <span className="whitespace-nowrap text-lg font-bold tracking-tight sm:text-[1.35rem]">{t("brand")}</span>
          </Link>
          <nav className="ml-4 hidden items-center gap-0.5 xl:flex" aria-label="Main">
            {NAV.map(([href, key]) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-1.5 text-[0.95rem] font-medium text-ink/70 transition-colors hover:text-ink",
                  active(href) && "bg-saffron-soft text-ink",
                )}
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex rounded-full bg-paper-2 p-1 text-sm font-semibold" role="group" aria-label="Language">
              {(["en", "hi"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={cn("min-h-8 rounded-full px-2.5 transition-colors sm:px-3", lang === l ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink")}
                >
                  <span className="sm:hidden">{l === "en" ? "EN" : "हिं"}</span>
                  <span className="hidden sm:inline">{l === "en" ? "English" : "हिंदी"}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setVoiceOn(!voiceOn)}
              aria-pressed={voiceOn}
              title={voiceOn ? t("voice.on") : t("voice.off")}
              className="hidden size-10 place-items-center rounded-full text-ink/70 hover:bg-paper-2 sm:grid"
            >
              {voiceOn ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
              <span className="sr-only">{voiceOn ? t("voice.on") : t("voice.off")}</span>
            </button>
            <button
              onClick={() => setSimple(!simple)}
              aria-pressed={simple}
              title={t("simple")}
              className={cn("hidden size-10 place-items-center rounded-full hover:bg-paper-2 sm:grid", simple ? "text-saffron-deep" : "text-ink/70")}
            >
              <Type className="size-5" />
              <span className="sr-only">{t("simple")}</span>
            </button>
            <a href="tel:1930" className="ml-1 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-sos px-3 sm:gap-2 sm:px-4 font-semibold text-white shadow-[0_10px_24px_-12px_rgb(220_38_38/0.8)] hover:bg-[#b91c1c]">
              <Phone className="size-4" /> <span className="hidden sm:inline">{t("sos.call")}</span><span className="sm:hidden">1930</span>
            </a>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] xl:hidden [&::-webkit-scrollbar]:hidden" aria-label="Main mobile">
          {NAV.map(([href, key]) => (
            <Link
              key={href}
              href={href}
              className={cn("shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-ink/70", active(href) && "bg-saffron-soft text-ink")}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="mt-20 border-t border-line bg-card print:hidden">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Mark className="size-7" />
              <span className="text-lg font-bold">{t("brand")}</span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-muted">{t("foot.proto")}</p>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-paper-2 px-3 py-1 text-xs text-muted">
              <span className={cn("size-2 rounded-full", ai ? "bg-mint" : "bg-saffron")} />
              {ai === null ? "…" : ai ? t("ai.on") : t("ai.off")}
            </p>
          </div>
          <div className="text-sm">
            <p className="font-semibold">{t("brand")}</p>
            <ul className="mt-3 space-y-2 text-muted">
              {NAV.slice(1).map(([href, key]) => (
                <li key={href}><Link href={href} className="hover:text-ink">{t(key)}</Link></li>
              ))}
              <li><Link href="/desk" className="font-semibold text-ink hover:underline">{t("nav.desk")} →</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold">{t("help.title")}</p>
            <ul className="mt-3 space-y-2 text-muted">
              <li><a href="tel:1930" className="font-semibold text-sos">1930</a> · {t("help.1930")}</li>
              <li><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="hover:text-ink">cybercrime.gov.in</a></li>
              <li><Link href="/whats-real" className="hover:text-ink">{t("foot.real")}</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
