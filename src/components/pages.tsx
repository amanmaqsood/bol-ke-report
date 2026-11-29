"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, FileText, Phone } from "lucide-react";
import { useApp } from "./app-provider";
import { ButtonLink, Card, Pill } from "./ui";
import { store } from "@/lib/store";
import { PLAYBOOK } from "@/lib/playbook";
import { SCAM_ART, SCAM_LABEL } from "@/lib/scams";
import { Reveal, Spotlight } from "./motion";
import { formatINR } from "@/lib/numbers";
import type { Draft, Report } from "@/lib/types";

function PageHead({ title, sub, art }: { title: string; sub?: string; art?: string }) {
  return (
    <section className="glow relative overflow-hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 py-12 sm:py-16">
        <div>
          <h1 className="display max-w-2xl text-[clamp(2.6rem,6vw,4.4rem)]">{title}</h1>
          {sub && <p className="mt-4 max-w-2xl text-lg text-muted">{sub}</p>}
        </div>
        {art && <Image src={art} alt="" width={240} height={240} priority className="float hidden size-56 shrink-0 object-contain mix-blend-multiply md:block" />}
      </div>
    </section>
  );
}

export function Reports() {
  const { t, lang } = useApp();
  const [reports, setReports] = useState<Report[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  useEffect(() => {
    setReports(store.reports());
    setDraft(store.getDraft());
  }, []);

  return (
    <>
      <PageHead title={t("reports.title")} sub={t("reports.sub")} art="/art3d/document.png" />
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-10">
        {draft?.story && (
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5 ring-2 ring-saffron">
            <div>
              <Pill className="bg-saffron text-ink">{t("reports.draft")}</Pill>
              <p className="mt-2 line-clamp-2 text-muted">“{draft.story}”</p>
            </div>
            <ButtonLink href="/report" variant="ink">{t("reports.resume")} <ArrowRight className="size-4" /></ButtonLink>
          </Card>
        )}
        {reports.length === 0 && !draft?.story && (
          <Card className="p-8 text-center">
            <FileText className="mx-auto size-8 text-muted" />
            <p className="mt-3 text-lg font-semibold">{t("reports.empty")}</p>
            <ButtonLink href="/report?category=money" variant="primary" className="mt-5">{t("home.speak")}</ButtonLink>
          </Card>
        )}
        {reports.map((r) => (
          <Card key={r.ref} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-mono text-lg font-semibold">{r.ref}</p>
              <p className="text-muted">
                {SCAM_LABEL[r.facts.scamType ?? "other"][lang]}
                {r.facts.amount !== undefined ? ` · ${formatINR(r.facts.amount)}` : ""} · {new Date(r.submittedAt).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN")}
              </p>
            </div>
            <ButtonLink href={`/track?ref=${encodeURIComponent(r.ref)}`} variant="ghost">{t("reports.open")}</ButtonLink>
          </Card>
        ))}
      </div>
    </>
  );
}

export function Playbook() {
  const { t, lang } = useApp();
  return (
    <>
      <PageHead title={t("playbook.title")} sub={t("playbook.sub")} art="/art3d/book.png" />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 md:grid-cols-2">
        {PLAYBOOK.map((p, i) => (
          <Reveal key={p.type} delay={(i % 2) * 120}>
          <Spotlight className="h-full rounded-[var(--radius-card)]">
          <Card id={p.type} className="flex h-full flex-col p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="pt-2 text-2xl font-bold">{SCAM_LABEL[p.type][lang]}</h2>
              {SCAM_ART[p.type] && <Image src={SCAM_ART[p.type]!} alt="" width={96} height={96} className="float -mr-2 -mt-3 size-24 shrink-0 object-contain mix-blend-multiply" style={{ animationDelay: `${i * -0.7}s` }} />}
            </div>
            <p className="mt-3 rounded-2xl bg-saffron-soft px-4 py-3 font-semibold text-ink ring-1 ring-[#fcd9b6]">{p.truth[lang]}</p>
            <p className="eyebrow mt-5 text-muted">{t("playbook.how")}</p>
            <p className="mt-1">{p.how[lang]}</p>
            <p className="eyebrow mt-5 text-muted">{t("playbook.flags")}</p>
            <ul className="mt-2 space-y-1.5">
              {p.flags.map((f, i) => (
                <li key={i} className="flex gap-2"><span className="text-saffron-deep">●</span> {f[lang]}</li>
              ))}
            </ul>
            <p className="eyebrow mt-5 text-muted">{t("playbook.hour")}</p>
            <ol className="mt-2 space-y-1.5">
              {p.firstHour.map((f, i) => (
                <li key={i} className="flex gap-3"><span className="font-mono text-saffron-deep">{i + 1}</span> {f[lang]}</li>
              ))}
            </ol>
          </Card>
          </Spotlight>
          </Reveal>
        ))}
      </div>
    </>
  );
}

const HELP = [
  { key: "help.1930", d: "help.1930.d", href: "tel:1930", label: "1930", sos: true },
  { key: "help.portal", d: "help.portal.d", href: "https://cybercrime.gov.in", label: "cybercrime.gov.in" },
  { key: "help.chakshu", d: "help.chakshu.d", href: "https://sancharsaathi.gov.in", label: "sancharsaathi.gov.in" },
  { key: "help.bank", d: "help.bank.d" },
] as const;

export function Help() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("help.title")} art="/art3d/phone.png" />
      <div className="mx-auto grid max-w-4xl gap-4 px-4 py-10">
        {HELP.map((h) => (
          <Card key={h.key} className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-bold">{t(h.key)}</h2>
              <p className="mt-1 text-muted">{t(h.d)}</p>
            </div>
            {"href" in h && (
              <a
                href={h.href}
                target={h.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold ${"sos" in h ? "bg-sos text-white" : "bg-ink text-white"}`}
              >
                {"sos" in h ? <Phone className="size-4" /> : <ExternalLink className="size-4" />} {h.label}
              </a>
            )}
          </Card>
        ))}
        <p className="text-sm text-muted">{t("help.note")}</p>
      </div>
    </>
  );
}

const REAL = {
  works: {
    en: ["Speaking the story in Hindi, English or Hinglish", "Reading back each fact aloud and correcting it by voice", "Fact extraction, with or without an AI key", "Hiding OTPs, PINs and Aadhaar numbers from the transcript", "Payment screenshot fingerprint (SHA-256) and UTR check", "Complaint draft with sections from a fixed table", "Scam Playbook and first-hour steps", "Scam Radar check by voice or text", "Autosaved drafts and reports on this device"],
    hi: ["हिंदी, अंग्रेज़ी या हिंग्लिश में बोलकर कहानी बताना", "हर बात पढ़कर सुनाना और बोलकर सुधारना", "AI की के साथ या उसके बिना जानकारी निकालना", "ट्रांसक्रिप्ट से OTP, PIN और आधार नंबर छिपाना", "स्क्रीनशॉट का फ़िंगरप्रिंट (SHA-256) और UTR जाँच", "तय तालिका से धाराओं के साथ शिकायत का मसौदा", "स्कैम प्लेबुक और पहले घंटे के कदम", "आवाज़ या टेक्स्ट से स्कैम रडार जाँच", "इस डिवाइस पर अपने आप सेव होने वाली रिपोर्ट"],
  },
  sim: {
    en: ["Complaint registration and reference number", "Bank alert, money held and tracing", "UPI ID flagging for other users", "DigiLocker identity check", "Officer assignment", "Scam Radar's existing reports (synthetic)"],
    hi: ["शिकायत दर्ज होना और संदर्भ नंबर", "बैंक को सूचना, पैसे रुकना और तलाश", "दूसरों के लिए UPI ID फ़्लैग करना", "DigiLocker पहचान जाँच", "अधिकारी नियुक्ति", "स्कैम रडार की मौजूदा रिपोर्ट (नकली)"],
  },
  official: {
    en: ["Handoff to the National Cyber Crime Reporting Portal", "Citizen Financial Cyber Fraud Reporting system for bank holds", "Payment app and bank fraud teams", "Police case systems", "Real fraud intelligence shared lawfully"],
    hi: ["राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल को भेजना", "बैंक होल्ड के लिए नागरिक वित्तीय साइबर धोखाधड़ी रिपोर्टिंग सिस्टम", "पेमेंट ऐप और बैंक की धोखाधड़ी टीमें", "पुलिस केस सिस्टम", "कानूनी रूप से साझा की गई असली धोखाधड़ी जानकारी"],
  },
};

export function WhatsReal() {
  const { t, lang } = useApp();
  const cols = [
    ["real.works", REAL.works, "bg-held-soft text-held"],
    ["real.sim", REAL.sim, "bg-saffron-soft text-saffron-deep"],
    ["real.official", REAL.official, "bg-paper-2 text-muted"],
  ] as const;
  return (
    <>
      <PageHead title={t("real.title")} sub={t("strip")} art="/art3d/shield.png" />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 md:grid-cols-3">
        {cols.map(([key, list, tone]) => (
          <Card key={key} className="p-6">
            <Pill className={tone}>{t(key)}</Pill>
            <ul className="mt-4 space-y-2.5">
              {list[lang].map((x) => (
                <li key={x} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-current opacity-60" /> {x}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <Link href="/help" className="font-semibold text-saffron-deep hover:underline">{t("help.title")} →</Link>
      </div>
    </>
  );
}
