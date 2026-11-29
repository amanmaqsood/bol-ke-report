"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Building2, Check, Clock, Flag, Landmark, ShieldCheck, ShieldX, UserCheck, UsersRound, X } from "lucide-react";
import { useApp } from "./app-provider";
import { Button, Card, Pill, cn } from "./ui";
import { SYNTHETIC_CASES, type DeskCase } from "@/lib/desk";
import { completeness, priorityScore, type PriorityLevel } from "@/lib/priority";
import { checkHandle } from "@/lib/radar";
import { store } from "@/lib/store";
import { formatINR } from "@/lib/numbers";
import { SCAM_ART, SCAM_LABEL } from "@/lib/scams";
import { sectionLabel, sectionsFor } from "@/lib/legal";
import { voiceLang as vlInfo } from "@/lib/languages";
import { verifyLog } from "@/lib/evidence";
import type { Report } from "@/lib/types";

type Status = "new" | "hold" | "flagged" | "assigned";

const LEVEL: Record<PriorityLevel, { label: string; cls: string; bar: string }> = {
  critical: { label: "Critical", cls: "bg-sos text-white", bar: "bg-sos" },
  high: { label: "High", cls: "bg-saffron text-white", bar: "bg-saffron" },
  normal: { label: "Normal", cls: "bg-paper-2 text-ink", bar: "bg-mint" },
};

function minutesSinceFraud(r: Report): number | undefined {
  const w = r.facts.when;
  if (!w) return undefined;
  const [y, m, d] = w.date.split("-").map(Number);
  const [h, min] = (w.time ?? (w.part === "morning" ? "09:00" : w.part === "afternoon" ? "14:00" : w.part === "evening" ? "18:00" : w.part === "night" ? "21:00" : "12:00")).split(":").map(Number);
  const t = new Date(y, m - 1, d, h, min).getTime();
  return Math.max(0, Math.round((Math.min(Date.now(), r.submittedAt) - t) / 60000)) + Math.round((Date.now() - r.submittedAt) / 60000);
}

function fromReport(r: Report): DeskCase & { log?: Report["log"] } {
  return {
    ref: r.ref,
    source: "device",
    receivedMinAgo: Math.round((Date.now() - r.submittedAt) / 60000),
    fraudMinAgo: minutesSinceFraud(r),
    facts: r.facts,
    utr: r.evidence?.utr,
    evidence: Boolean(r.evidence?.sha256),
    evidenceHash: r.evidence?.sha256,
    voiceLang: r.voiceLang ?? r.lang,
    story: r.story,
    complaint: r.complaint,
    onBehalf: Boolean(r.onBehalf),
    log: r.log,
  };
}

const ago = (m?: number) => (m === undefined ? "time not given" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ${m % 60} min ago` : `${Math.floor(m / 1440)} days ago`);

export function Desk() {
  const { lang } = useApp();
  const [local, setLocal] = useState<(DeskCase & { log?: Report["log"] })[]>([]);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [chain, setChain] = useState<Record<string, "ok" | number>>({});
  const [, tick] = useState(0);

  useEffect(() => {
    setLocal(store.reports().map(fromReport));
    try {
      setStatus(JSON.parse(localStorage.getItem("bkr.desk") ?? "{}"));
    } catch {}
    const id = setInterval(() => tick((v) => v + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const cases = useMemo(() => {
    const all: (DeskCase & { log?: Report["log"] })[] = [...local, ...SYNTHETIC_CASES];
    return all.map((c) => {
      const cluster = c.facts.handle ? checkHandle(c.facts.handle).count : 0;
      const p = priorityScore({ facts: c.facts, minutesSince: c.fraudMinAgo, clusterCount: cluster, hasUtr: Boolean(c.utr), hasEvidence: c.evidence });
      const comp = completeness(c.facts, c.utr, c.evidence);
      if (c.fraudMinAgo !== undefined) {
        comp.items = comp.items.map((i) => (i.key === "when" ? { ...i, ok: true } : i));
        comp.ratio = comp.items.filter((i) => i.ok).length / comp.items.length;
      }
      return { ...c, cluster, p, comp };
    }).sort((a, b) => b.p.score - a.p.score);
  }, [local]);

  const current = cases.find((c) => c.ref === sel) ?? cases[0];
  const setCaseStatus = (ref: string, s: Status) => {
    const next = { ...status, [ref]: s };
    setStatus(next);
    localStorage.setItem("bkr.desk", JSON.stringify(next));
  };

  const inside2h = cases.filter((c) => c.fraudMinAgo !== undefined && c.fraudMinAgo <= 120).length;
  const atRisk = cases.reduce((s, c) => s + (status[c.ref] === "hold" ? 0 : c.facts.amount ?? 0), 0);
  const repeat = cases.filter((c) => c.cluster >= 5).length;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Pill className="bg-sky-soft px-3 py-1 text-sm text-sky"><Building2 className="size-4" /> For cyber cells and bank fraud desks</Pill>
          <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4rem)]">Cyber Cell Desk</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Every voice report arrives complete and sorted by how much time is left to stop the money. The queue below is simulated; reports you file on this device appear in it too.
          </p>
        </div>
        <Link href="/report?sample=job" className="cta-gradient inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold text-white shadow-[var(--shadow-cta)]">
          File a test report
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Open cases", v: cases.length, cls: "" },
          { label: "Money left under 2 hours ago", v: inside2h, cls: "text-sos" },
          { label: "Still at risk", v: formatINR(atRisk), cls: "text-saffron-deep" },
          { label: "Repeat UPI IDs (5+ reports)", v: repeat, cls: "text-violet" },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className={cn("display mt-2 text-4xl", s.cls)}>{s.v}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[0.95fr_1.25fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="font-semibold">Queue · sorted by urgency</p>
            <p className="text-xs text-muted">updates every 30 s</p>
          </div>
          <ul className="max-h-[720px] divide-y divide-line overflow-auto">
            {cases.map((c) => {
              const L = LEVEL[c.p.level];
              const st = status[c.ref];
              return (
                <li key={c.ref}>
                  <button onClick={() => setSel(c.ref)} className={cn("flex w-full gap-3 px-5 py-4 text-left transition-colors hover:bg-paper", current?.ref === c.ref && "bg-saffron-soft/60")}>
                    <span className={cn("mt-1 w-1.5 shrink-0 rounded-full", L.bar)} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", L.cls)}>{L.label} · {c.p.score}</span>
                        <span className="font-semibold">{SCAM_LABEL[c.facts.scamType ?? "other"].en}</span>
                        {c.source === "device" && <Pill className="bg-held-soft text-held">your report</Pill>}
                        {st && <Pill className="bg-sky-soft text-sky">{st === "hold" ? "hold requested" : st}</Pill>}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                        <span className="font-semibold text-ink">{c.facts.amount !== undefined ? formatINR(c.facts.amount) : "no money lost"}</span>
                        <span className="font-mono">{c.facts.handle ?? "—"}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {ago(c.fraudMinAgo)}</span>
                        <span>{vlInfo(c.voiceLang).native}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {current && (
          <Card key={current.ref} className="rise p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-sm text-muted">{current.ref}</p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight">
                  {current.facts.amount !== undefined ? formatINR(current.facts.amount) : "Harassment case"} · {SCAM_LABEL[current.facts.scamType ?? "other"].en}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={cn("rounded-full px-3 py-1 text-sm font-bold", LEVEL[current.p.level].cls)}>{LEVEL[current.p.level].label} priority · {current.p.score}/100</span>
                  {current.p.reasons.map((r) => <Pill key={r} className="bg-paper-2 px-3 py-1 text-sm text-ink">{r}</Pill>)}
                </div>
              </div>
              {SCAM_ART[current.facts.scamType ?? "other"] && (
                <Image src={SCAM_ART[current.facts.scamType ?? "other"]!} alt="" width={96} height={96} className="float size-24 object-contain mix-blend-multiply" />
              )}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl bg-paper p-4 text-sm">
                <dt className="text-muted">Paid through</dt><dd className="font-semibold">{current.facts.app ?? "—"}</dd>
                <dt className="text-muted">Started on</dt><dd className="font-semibold">{current.facts.platform ?? "—"}</dd>
                <dt className="text-muted">Recipient</dt><dd className="font-mono font-semibold">{current.facts.handle ?? "—"}</dd>
                <dt className="text-muted">UTR</dt><dd className="font-mono font-semibold">{current.utr ?? "—"}</dd>
                <dt className="text-muted">Money left</dt><dd className="font-semibold">{ago(current.fraudMinAgo)}</dd>
                <dt className="text-muted">Spoken in</dt><dd className="font-semibold">{vlInfo(current.voiceLang).english}{current.onBehalf ? " · filed by family, consent recorded" : ""}</dd>
              </dl>
              <div className="rounded-2xl bg-paper p-4">
                <p className="text-sm font-semibold">Ready for action</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {current.comp.items.map((i) => (
                    <li key={i.key} className="flex items-center gap-2">
                      {i.ok ? <Check className="size-4 text-held" /> : <X className="size-4 text-sos" />}
                      {{ amount: "Amount", handle: "Recipient UPI ID or number", utr: "12-digit UTR", when: "Time of transaction", evidence: "Screenshot with fingerprint" }[i.key]}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-mint" style={{ width: `${current.comp.ratio * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl rounded-tl-md bg-violet-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet">Citizen&apos;s own words</p>
              <p className="mt-1" lang={vlInfo(current.voiceLang).bcp47}>“{current.story}”</p>
            </div>

            {current.cluster > 0 && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-sos-soft p-4 text-[#991b1b]">
                <UsersRound className="size-5 shrink-0" />
                <p className="text-sm font-semibold">
                  {current.facts.handle} appears in {current.cluster} reports on Scam Radar. Linking them gives one stronger case against the same account.
                </p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {sectionsFor(current.facts.scamType).map((s) => (
                <Pill key={s.code + s.law} className="bg-violet-soft px-3 py-1 font-mono text-sm text-violet">{sectionLabel(s)}</Pill>
              ))}
              {current.evidenceHash && <Pill className="bg-paper-2 px-3 py-1 font-mono text-xs">SHA-256 {current.evidenceHash.slice(0, 16)}…</Pill>}
            </div>

            {current.log && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  variant="ghost"
                  onClick={async () => {
                    const bad = await verifyLog(current.log!);
                    setChain((c) => ({ ...c, [current.ref]: bad === -1 ? "ok" : bad }));
                  }}
                >
                  <ShieldCheck className="size-4" /> Verify evidence chain
                </Button>
                {chain[current.ref] === "ok" && <Pill className="bg-held-soft px-3 py-1.5 text-sm text-held"><BadgeCheck className="size-4" /> 6 of 6 hashes match</Pill>}
                {typeof chain[current.ref] === "number" && <Pill className="bg-sos-soft px-3 py-1.5 text-sm text-sos"><ShieldX className="size-4" /> Broken at step {(chain[current.ref] as number) + 1}</Pill>}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
              <Button variant={status[current.ref] === "hold" ? "green" : "primary"} onClick={() => setCaseStatus(current.ref, "hold")}>
                <Landmark className="size-4" /> {status[current.ref] === "hold" ? "Hold requested" : "Request hold from bank"}
              </Button>
              <Button variant="ghost" onClick={() => setCaseStatus(current.ref, "flagged")}>
                <Flag className="size-4" /> Flag UPI ID with payment app
              </Button>
              <Button variant="ghost" onClick={() => setCaseStatus(current.ref, "assigned")}>
                <UserCheck className="size-4" /> Assign to me
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted">Actions here are simulated. In a pilot they would go to the bank through the national fraud reporting system.</p>
            {lang === "hi" && <p className="mt-1 text-xs text-muted">यह डेस्क अधिकारियों के लिए है और अंग्रेज़ी में है।</p>}
          </Card>
        )}
      </div>
    </div>
  );
}
