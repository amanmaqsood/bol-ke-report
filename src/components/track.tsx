"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Circle, Loader2, Phone, Volume2 } from "lucide-react";
import { useApp } from "./app-provider";
import { Button, Card, Pill, cn } from "./ui";
import { CountUp, Stamp } from "./motion";
import { ActionKit, PrintableComplaint } from "./action-kit";
import { checkHandle } from "@/lib/radar";
import { AlertTriangle } from "lucide-react";
import { useVoice } from "@/hooks/use-voice";
import { store } from "@/lib/store";
import { SPOKEN } from "@/lib/i18n";
import { formatINR } from "@/lib/numbers";
import { FACT_LABEL, factValue, requiredFacts } from "@/lib/describe";
import { SCAM_LABEL } from "@/lib/scams";
import { sectionLabel, sectionsFor } from "@/lib/legal";
import type { Report } from "@/lib/types";

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

export function Track() {
  const { t, lang, pick, ai, voiceOn } = useApp();
  const params = useSearchParams();
  const router = useRouter();
  const voice = useVoice({ lang, ai, voiceOn });
  const [ref, setRef] = useState(params.get("ref") ?? "");
  const [report, setReport] = useState<Report | null | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());
  const spoke = useRef(false);

  useEffect(() => {
    const r = params.get("ref");
    setReport(r ? store.report(r) : null);
  }, [params]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const spellRef = (r: string) => r.replace("BKR-", "").split("").join(" ");
  const speakRef = () => report && void voice.speak([pick(SPOKEN.sent), spellRef(report.ref)]);

  useEffect(() => {
    if (report && params.get("new") === "1" && !spoke.current) {
      spoke.current = true;
      speakRef();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report]);

  const lanes = useMemo(() => {
    if (!report) return [];
    const secs = (now - report.submittedAt) / 1000;
    const money = report.category === "money" && report.facts.amount !== undefined;
    const handle = report.facts.handle ?? "—";
    const list = [
      { key: "1", at: 0, show: true },
      { key: "2", at: 4, show: money && report.consents.freeze },
      { key: "3", at: 8, show: Boolean(report.facts.handle) && report.consents.flag },
      { key: "4", at: 12, show: money },
      { key: "5", at: Infinity, show: true },
    ] as const;
    return list
      .filter((l) => l.show)
      .map((l) => ({
        title: t(`track.lane.${l.key}`),
        detail: t(`track.lane.${l.key}d`, { handle }),
        state: secs >= l.at ? "done" : secs >= l.at - 4 ? "active" : "waiting",
      }));
  }, [report, now, t]);

  if (report === undefined) return <div className="grid min-h-[50vh] place-items-center"><Loader2 className="size-8 animate-spin text-muted" /></div>;

  if (!report) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="display text-4xl">{t("track.title")}</h1>
        <p className="mt-3 text-muted">{params.get("ref") ? t("track.notfound") : t("track.empty")}</p>
        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/track?ref=${encodeURIComponent(ref.trim())}`);
          }}
        >
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="BKR-261129-12345" aria-label={t("track.ref")} className="min-h-12 flex-1 rounded-full bg-card px-5 font-mono ring-1 ring-line" />
          <Button variant="ink" type="submit">{t("track.find")}</Button>
        </form>
        <Link href="/reports" className="mt-4 inline-block font-semibold text-saffron-deep hover:underline">{t("nav.reports")}</Link>
      </div>
    );
  }

  const amount = report.facts.amount;
  const cluster = report.facts.handle
    ? checkHandle(report.facts.handle, store.reports().filter((r) => r.consents.flag && r.facts.handle).map((r) => ({ handle: r.facts.handle!, type: r.facts.scamType ?? "other", amount: r.facts.amount ?? 0, city: "—", daysAgo: 0 })))
    : null;
  const secs = (now - report.submittedAt) / 1000;
  const heldShare = 0.45 + hash(report.ref) * 0.35;
  const held = amount !== undefined && report.consents.freeze && secs >= 4 ? Math.round((amount * heldShare) / 100) * 100 : 0;

  return (
    <>
    <div className="relative mx-auto max-w-5xl overflow-x-clip px-4 py-10 print:hidden">
      <Stamp label={lang === "hi" ? "दर्ज" : "REGISTERED"} className="absolute right-2 top-3 size-24 sm:right-10 sm:top-2 sm:size-44" />
      <div className="flex flex-wrap items-end justify-between gap-4 pr-24 sm:pr-48">
        <div>
          <p className="eyebrow text-saffron-deep">{t("track.ref")}</p>
          <h1 className="mt-1 font-mono text-[clamp(1.6rem,4vw,2.6rem)] font-semibold tracking-tight">{report.ref}</h1>
          <p className="mt-1 text-muted">{SCAM_LABEL[report.facts.scamType ?? "other"][lang]} · {new Date(report.submittedAt).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN")}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2">
          <Button variant="ghost" onClick={speakRef}><Volume2 className="size-4" /> {t("track.speak")}</Button>
          <a href="tel:1930" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sos px-5 font-semibold text-white"><Phone className="size-4" /> 1930</a>
        </div>
      </div>

      {cluster && cluster.count > 1 && (
        <div className="mt-6 flex items-start gap-4 rounded-[var(--radius-card)] bg-sos-soft p-5 ring-1 ring-[#f6d4d4]">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-sos"><AlertTriangle className="size-6" /></span>
          <div>
            <p className="font-bold text-[#991b1b]">{t("cluster.title", { n: cluster.count - 1, handle: report.facts.handle ?? "" })}</p>
            <p className="mt-1 text-sm text-[#991b1b]/80">{t("cluster.sub")}</p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          {amount !== undefined && report.consents.freeze && (
            <Card className="overflow-hidden ring-0">
              <div className="bg-gradient-to-br from-[#16a34a] to-[#0f7a37] p-7 text-white">
                <p className="eyebrow text-white/75">{t("track.held")}</p>
                <p className="display mt-2 text-6xl">{secs >= 4 ? <CountUp to={held} prefix="₹" duration={1600} /> : <Loader2 className="size-10 animate-spin" />}</p>
                <p className="mt-2 text-white/85">{t("track.of", { sent: formatINR(amount) })}</p>
                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-white transition-all duration-1000" style={{ width: `${secs >= 4 ? heldShare * 100 : 4}%` }} />
                </div>
                {secs >= 12 && <p className="mt-3 text-sm text-white/85">{t("track.moving", { amount: formatINR(amount - held) })}</p>}
              </div>
            </Card>
          )}
          <Card className="p-6">
            <ol className="relative space-y-6">
              {lanes.map((l, i) => (
                <li key={i} className="relative flex gap-4">
                  {i < lanes.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-4px)] w-0.5 bg-line" />}
                  <span className={cn("relative grid size-8 shrink-0 place-items-center rounded-full", l.state === "done" ? "bg-held text-white" : l.state === "active" ? "bg-saffron text-ink" : "bg-paper-2 text-muted")}>
                    {l.state === "done" ? <Check className="size-4" /> : l.state === "active" ? <Loader2 className="size-4 animate-spin" /> : <Circle className="size-3" />}
                  </span>
                  <div>
                    <p className="font-semibold">{l.title}</p>
                    <p className="text-sm text-muted">{l.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 rounded-xl bg-paper-2 px-4 py-3 text-xs text-muted">{t("track.simulated")}</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
              {requiredFacts(report.category).map((k) => (
                <div key={k} className="contents">
                  <dt className="text-sm text-muted">{FACT_LABEL[k][lang]}</dt>
                  <dd className={cn("font-semibold", k === "handle" && "font-mono")}>{factValue(k, report.facts, lang) ?? "—"}</dd>
                </div>
              ))}
              {report.evidence?.utr && (
                <div className="contents">
                  <dt className="text-sm text-muted">UTR</dt>
                  <dd className="font-mono font-semibold">{report.evidence.utr}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {sectionsFor(report.facts.scamType).map((s) => (
                <Pill key={s.code + s.law} className="bg-violet-soft font-mono text-violet">{sectionLabel(s)}</Pill>
              ))}
              {report.identityChecked && <Pill className="bg-held-soft text-held">DigiLocker ✓</Pill>}
              {report.onBehalf?.consent && <Pill className="bg-paper-2 text-ink">{t("review.consent.ok")}</Pill>}
            </div>
          </Card>
          <Card className="p-6">
            <p className="font-semibold">{t("review.complaint")}</p>
            <p className="mt-3 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-text/90">{report.complaint}</p>
          </Card>
          <p className="text-sm text-muted">{t("track.call")}</p>
        </div>
      </div>
      <ActionKit report={report} voice={voice} />
    </div>
    <PrintableComplaint report={report} />
    </>
  );
}
