"use client";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AlertOctagon, CircleHelp, Mic, ShieldAlert, Square } from "lucide-react";
import { useApp } from "./app-provider";
import { Button, Card, Pill, cn } from "./ui";
import { useVoice } from "@/hooks/use-voice";
import { checkHandle, topClusters, type RadarReport, type RadarResult } from "@/lib/radar";
import { findHandle } from "@/lib/extract";
import { formatINR } from "@/lib/numbers";
import { SCAM_LABEL } from "@/lib/scams";
import { playFor } from "@/lib/playbook";
import { store } from "@/lib/store";

export function Radar() {
  const { t, lang, ai, voiceOn } = useApp();
  const params = useSearchParams();
  const router = useRouter();
  const voice = useVoice({ lang, ai, voiceOn });
  const [q, setQ] = useState(params.get("q") ?? "");
  const [result, setResult] = useState<RadarResult | null>(null);
  const top = useMemo(() => topClusters(6), []);

  // Reports flagged on this device join the synthetic data, so a citizen's
  // own report immediately warns the next check.
  const local = (): RadarReport[] =>
    store
      .reports()
      .filter((r) => r.consents.flag && r.facts.handle)
      .map((r) => ({ handle: r.facts.handle!, type: r.facts.scamType ?? "other", amount: r.facts.amount ?? 0, city: "—", daysAgo: 0 }));

  const run = (query: string) => {
    if (!query.trim()) return;
    const res = checkHandle(query, local());
    setResult(res);
    const msg =
      res.level === "high" ? t("radar.high") : res.level === "watch" ? t("radar.watch") : t("radar.none");
    void voice.speak(res.count ? `${msg} ${res.count} ${t("radar.count")}.` : msg);
  };

  useEffect(() => {
    const p = params.get("q");
    if (p) {
      setQ(p);
      setResult(checkHandle(p, local()));
    }
  }, [params]);

  async function speakIt() {
    if (voice.state === "listening") return voice.stop();
    try {
      const heard = await voice.listen();
      const handle = findHandle(heard.text) ?? heard.text.trim();
      setQ(handle);
      router.replace(`/radar?q=${encodeURIComponent(handle)}`);
      run(handle);
    } catch {
      /* typing still works */
    }
  }

  const play = result?.types[0] ? playFor(result.types[0].type) : undefined;

  return (
    <>
      <section className="glow relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Pill className="bg-held-soft px-3 py-1 text-sm text-held"><ShieldAlert className="size-4" /> {t("radar.title")}</Pill>
            <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,6vw,4.6rem)]">{t("home.check.title")}</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">{t("radar.sub")}</p>
            <form
              className="mt-8 flex max-w-2xl flex-wrap gap-2 sm:flex-nowrap"
              onSubmit={(e) => {
                e.preventDefault();
                router.replace(`/radar?q=${encodeURIComponent(q.trim())}`);
                run(q);
              }}
            >
              <label htmlFor="radar-q" className="sr-only">{t("radar.ph")}</label>
              <input
                id="radar-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("radar.ph")}
                className="min-h-14 w-full rounded-full bg-card px-6 font-mono text-lg ring-1 ring-line placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => void speakIt()}
                className={cn("grid size-14 shrink-0 place-items-center rounded-full", voice.state === "listening" ? "bg-sos text-white" : "cta-gradient text-white shadow-[var(--shadow-cta)]")}
                aria-label={t("radar.speak")}
              >
                {voice.state === "listening" ? <Square className="size-5 fill-white" /> : <Mic className="size-6" />}
              </button>
              <button className="min-h-14 shrink-0 rounded-full bg-held px-8 text-lg font-bold text-white hover:bg-[#126b33]">{t("radar.go")}</button>
            </form>
            {voice.interim && <p className="mt-3 text-muted">{voice.interim}</p>}
          </div>
          <Image src="/art3d/radar.png" alt="" width={360} height={360} priority className="float mx-auto hidden size-80 object-contain mix-blend-multiply lg:block" />
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-6xl gap-6 px-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          {result && (
            <Card
              className={cn(
                "rise overflow-hidden ring-0",
                result.level === "high" ? "bg-sos text-white" : result.level === "watch" ? "bg-saffron-soft ring-1 ring-[#fcd9b6]" : "bg-card ring-1 ring-line",
              )}
              aria-live="polite"
            >
              <div className="p-7">
                <div className="flex items-center gap-3">
                  {result.level === "none" ? <CircleHelp className="size-7 text-muted" /> : <AlertOctagon className="size-7" />}
                  <p className="text-2xl font-bold">
                    {result.level === "high" ? t("radar.high") : result.level === "watch" ? t("radar.watch") : t("radar.none")}
                  </p>
                </div>
                <p className="mt-2 font-mono opacity-80">{result.handle ?? result.query}</p>
                {result.count > 0 && (
                  <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                      <dt className="text-sm opacity-75">{t("radar.count")}</dt>
                      <dd className="display text-3xl sm:text-4xl">{result.count}</dd>
                    </div>
                    <div>
                      <dt className="text-sm opacity-75">{t("radar.total")}</dt>
                      <dd className="display text-3xl sm:text-4xl">{formatINR(result.total)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm opacity-75">{t("radar.seen")}</dt>
                      <dd className="display text-3xl sm:text-4xl">
                        {result.lastSeenDaysAgo === 0 ? t("radar.today") : t("radar.days", { n: result.lastSeenDaysAgo ?? 0 })}
                      </dd>
                    </div>
                  </dl>
                )}
                {result.types.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {result.types.map((x) => (
                      <Pill key={x.type} className={result.level === "high" ? "bg-white/15 text-white" : "bg-violet-soft text-violet"}>
                        {SCAM_LABEL[x.type][lang]} · {x.count}
                      </Pill>
                    ))}
                    {result.cities.map((c) => (
                      <Pill key={c} className={result.level === "high" ? "bg-white/10 text-white/85" : "bg-paper-2 text-muted"}>{c}</Pill>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}

          {play && (
            <Card className="p-6">
              <p className="eyebrow text-saffron-deep">{t("playbook.flags")}</p>
              <ul className="mt-3 space-y-2">
                {play.flags.map((f, i) => <li key={i} className="flex gap-2"><span className="text-saffron-deep">●</span>{f[lang]}</li>)}
              </ul>
              <p className="mt-4 font-semibold">{play.truth[lang]}</p>
            </Card>
          )}

          <p className="text-sm text-muted">{t("radar.synthetic")}</p>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold">{t("radar.top")}</h2>
          <ul className="mt-4 divide-y divide-line">
            {top.map((c) => (
              <li key={c.handle}>
                <button
                  onClick={() => {
                    setQ(c.handle);
                    router.replace(`/radar?q=${encodeURIComponent(c.handle)}`);
                    run(c.handle);
                  }}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-paper/60"
                >
                  <span>
                    <span className="block font-mono font-semibold">{c.handle}</span>
                    <span className="text-sm text-muted">{SCAM_LABEL[c.type][lang]}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-lg font-semibold">{c.count}</span>
                    <span className="text-xs text-muted">{formatINR(c.total)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-4 w-full" onClick={() => void speakIt()}>
            <Mic className="size-4" /> {t("radar.speak")}
          </Button>
        </Card>
      </div>
    </>
  );
}
