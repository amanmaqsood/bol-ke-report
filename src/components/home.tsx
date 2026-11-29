"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Briefcase, Mic, Phone, QrCode, Search, ShieldAlert, Siren } from "lucide-react";
import { useApp } from "./app-provider";
import { LivingDemo } from "./living-demo";
import { Journey } from "./journey";
import { CountUp, FloatingObjects, RadarSweep, Reveal, Spotlight, Ticker, VoiceRibbons } from "./motion";
import { ButtonLink, Card, cn } from "./ui";
import { QUICK_STARTS, SCAM_ART } from "@/lib/scams";
import { VOICE_LANGS } from "@/lib/languages";
import { useEffect } from "react";
import { PLAYBOOK } from "@/lib/playbook";
import { reportsThisWeek, topClusters } from "@/lib/radar";
import { SCAM_LABEL } from "@/lib/scams";
import { formatINR } from "@/lib/numbers";

const CHIP_STYLE = [
  { icon: Briefcase, cls: "bg-saffron-soft text-saffron-deep" },
  { icon: QrCode, cls: "bg-violet-soft text-violet" },
  { icon: Siren, cls: "bg-held-soft text-held" },
  { icon: ShieldAlert, cls: "bg-sky-soft text-sky" },
];

const SPEECH = [
  { said: "atharah hazaar", got: "₹18,000" },
  { said: "dedh lakh", got: "₹1,50,000" },
  { said: "अठारह हज़ार", got: "₹18,000" },
  { said: "rahul dot k at the rate ybl", got: "rahul.k@ybl" },
  { said: "kal shaam 6 baje", got: "Yesterday, 18:00" },
  { said: "OTP 482913", got: "OTP [hidden]" },
];

export function Home() {
  const { t, pick, lang } = useApp();
  const router = useRouter();
  const [q, setQ] = useState("");
  const week = reportsThisWeek();

  const features = [
    { img: "/art3d/mic.png", title: t("home.how.1"), body: t("home.how.1d") },
    { img: "/art3d/document.png", title: t("home.how.2"), body: t("home.how.2d") },
    { img: "/art3d/shield.png", title: t("home.how.3"), body: t("home.how.3d") },
  ];

  return (
    <>
      <section className="glow relative overflow-hidden">
        <VoiceRibbons className="opacity-80" />
        <FloatingObjects
          items={[
            { src: "/art3d/coins.png", className: "left-[44%] top-[6%] hidden xl:block", depth: 1.4, size: 78 },
            { src: "/art3d/shield.png", className: "right-[2%] bottom-[4%] hidden lg:block", depth: 0.8, size: 92 },
            { src: "/art3d/seal.png", className: "left-[2%] bottom-[2%] hidden lg:block opacity-90", depth: 1.1, size: 70 },
          ]}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-[1fr_1.15fr] lg:pb-24 lg:pt-20">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm font-medium text-muted ring-1 ring-line">
              <span className="size-2 rounded-full bg-mint" /> {t("home.kicker")}
            </p>
            <h1 className="display mt-6 text-[clamp(3rem,6.6vw,5.6rem)]">
              {t("home.title")}
              <span className="block bg-gradient-to-r from-saffron-deep via-saffron to-[#e0a100] bg-clip-text text-transparent">{t("home.title2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t("home.sub")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/report?category=money&listen=1"
                className="cta-gradient group inline-flex min-h-16 items-center gap-3 rounded-full pl-3 pr-8 text-xl font-bold text-white shadow-[var(--shadow-cta)] transition hover:brightness-105"
              >
                <span className="grid size-11 place-items-center rounded-full bg-white/20 transition-transform group-hover:scale-110">
                  <Mic className="size-6" />
                </span>
                {t("home.speak")}
              </Link>
              <Link href="/report?category=other" className="group inline-flex min-h-12 items-center gap-1.5 rounded-full px-4 font-semibold text-ink ring-1 ring-line bg-card hover:bg-paper-2">
                {t("home.other")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <RotatingHello />
              <span className="px-2 py-1.5 text-sm text-muted">{t("home.speak.sub")}</span>
            </div>
          </div>
          <div className="rise [animation-delay:120ms]">
            <LivingDemo />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5">
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={i} delay={i * 120}>
            <Spotlight className="h-full rounded-[var(--radius-card)]">
            <Card className="flex h-full items-start gap-5 p-6 transition-transform duration-300 hover:-translate-y-1">
              <Image src={f.img} alt="" width={88} height={88} className="-my-2 size-[88px] shrink-0 object-contain mix-blend-multiply" />
              <div>
                <h3 className="text-xl font-bold">{f.title}</h3>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{f.body}</p>
              </div>
            </Card>
            </Spotlight>
            </Reveal>
          ))}
        </div>

        <div className="mt-10">
          <p className="mb-4 text-lg font-bold">{t("home.quick")}</p>
          <div className="flex flex-wrap gap-3">
            {QUICK_STARTS.map((s, i) => {
              const st = CHIP_STYLE[i % CHIP_STYLE.length];
              const Icon = st.icon;
              return (
                <Link key={s.id} href={`/report?sample=${s.id}`} className={cn("group inline-flex min-h-14 items-center gap-2 rounded-full py-1 pl-1.5 pr-5 font-semibold transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]", st.cls)}>
                  {SCAM_ART[s.type] ? (
                    <span className="grid size-11 place-items-center rounded-full bg-white/80">
                      <Image src={SCAM_ART[s.type]!} alt="" width={40} height={40} className="size-10 object-contain mix-blend-multiply transition-transform group-hover:scale-110 group-hover:-rotate-6" />
                    </span>
                  ) : (
                    <Icon className="size-5" />
                  )}
                  <span className="text-ink">{pick(s.label)}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <form
          className="mt-8 grid items-center gap-4 rounded-[26px] bg-gradient-to-r from-held-soft via-[#f1fbf4] to-held-soft p-5 ring-1 ring-[#cdebd8] md:grid-cols-[auto_1fr_auto] md:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/radar?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <div className="flex items-center gap-3">
            <Search className="size-7 text-held" />
            <div>
              <p className="text-xl font-bold">{t("nav.radar")}: {t("home.check.title")}</p>
              <p className="text-sm text-muted"><span className="font-mono font-semibold text-held">{week}</span> {t("home.week")} · {t("home.sample")}</p>
            </div>
          </div>
          <label htmlFor="home-check" className="sr-only">{t("radar.ph")}</label>
          <input
            id="home-check"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("home.check.ph")}
            className="min-h-14 w-full rounded-full bg-card px-6 font-mono text-[0.95rem] ring-1 ring-line placeholder:text-muted"
          />
          <button className="min-h-14 rounded-full bg-held px-8 text-lg font-bold text-white hover:bg-[#126b33]">{t("home.check.go")}</button>
        </form>
      </section>

      <Journey />

      <section className="mx-auto mt-24 max-w-7xl px-5">
        <Reveal>
          <div className="relative grid items-center gap-10 overflow-hidden rounded-[32px] bg-card p-8 ring-1 ring-line shadow-[var(--shadow-card)] sm:p-12 lg:grid-cols-[1fr_0.85fr]">
            <div className="absolute -left-24 -top-24 size-72 rounded-full bg-mint/15 blur-3xl" />
            <div className="relative">
              <p className="eyebrow text-held">{t("nav.radar")}</p>
              <h2 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.6rem)]">{t("home.check.title")}</h2>
              <p className="mt-4 max-w-lg text-lg text-muted">{t("radar.sub")}</p>
              <div className="mt-7 grid max-w-md grid-cols-3 gap-4">
                <div>
                  <CountUp to={week} className="display block text-4xl text-held" />
                  <span className="text-sm text-muted">{lang === "hi" ? "इस हफ़्ते" : "this week"}</span>
                </div>
                <div>
                  <CountUp to={topClusters(9).length} className="display block text-4xl" />
                  <span className="text-sm text-muted">{lang === "hi" ? "सक्रिय समूह" : "active clusters"}</span>
                </div>
                <div>
                  <CountUp to={14} className="display block text-4xl text-sos" />
                  <span className="text-sm text-muted">{lang === "hi" ? "एक ही UPI ID पर" : "on one UPI ID"}</span>
                </div>
              </div>
              <Link href="/radar" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-held px-6 font-bold text-white hover:bg-[#126b33]">
                {t("radar.go")} <ArrowRight className="size-4" />
              </Link>
              <p className="mt-3 text-xs text-muted">{t("radar.synthetic")}</p>
            </div>
            <RadarSweep className="relative mx-auto w-full max-w-[380px]" />
          </div>
          <Ticker
            className="mt-5"
            items={topClusters(9).map((c) => (
              <Link key={c.handle} href={`/radar?q=${encodeURIComponent(c.handle)}`} className="flex items-center gap-3 rounded-full bg-card px-4 py-2.5 ring-1 ring-line hover:bg-paper-2">
                <span className={cn("size-2.5 rounded-full", c.count >= 10 ? "bg-sos" : "bg-saffron")} />
                <span className="font-mono text-sm font-semibold">{c.handle}</span>
                <span className="text-sm text-muted">{SCAM_LABEL[c.type][lang]}</span>
                <span className="rounded-full bg-paper-2 px-2 py-0.5 font-mono text-xs">{c.count} · {formatINR(c.total)}</span>
              </Link>
            ))}
          />
        </Reveal>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-5">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow text-saffron-deep">{lang === "hi" ? "भारत जैसे बोलता है" : "Built for how India speaks"}</p>
            <h2 className="display mt-3 text-[clamp(2.2rem,4vw,3.4rem)]">
              {lang === "hi" ? "हिंग्लिश में बोलिए। हम समझ लेंगे।" : "Say it in Hinglish. It still understands."}
            </h2>
            <p className="mt-4 max-w-lg text-lg text-muted">
              {lang === "hi"
                ? "रकम, तारीख़ और UPI ID जैसे लोग बोलते हैं वैसे ही पढ़े जाते हैं। OTP या PIN बोल दिया तो वह ट्रांसक्रिप्ट से हटा दिया जाता है।"
                : "Amounts, dates and UPI IDs are read the way people actually say them. If someone says an OTP or PIN out loud, it is removed before it goes anywhere."}
            </p>
          </div>
          <Card className="divide-y divide-line overflow-hidden p-0">
            {SPEECH.map((s) => (
              <div key={s.said} className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-4">
                <span className="rounded-2xl rounded-tl-md bg-violet-soft px-4 py-2 font-medium">“{s.said}”</span>
                <ArrowRight className="size-5 text-muted" />
                <span className={cn("justify-self-start rounded-xl px-3 py-1.5 font-mono font-semibold", s.got.includes("hidden") ? "bg-sos-soft text-sos" : "bg-held-soft text-held")}>{s.got}</span>
              </div>
            ))}
          </Card>
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-7xl gap-5 px-5 lg:grid-cols-3">
        <Card className="relative overflow-hidden p-8 lg:col-span-1">
          <p className="eyebrow text-muted">{lang === "hi" ? "2024 में" : "In 2024"}</p>
          <p className="display mt-3 text-6xl text-saffron-deep"><CountUp to={19} /> {lang === "hi" ? "लाख" : "lakh"}</p>
          <p className="mt-2 text-muted">{lang === "hi" ? "वित्तीय धोखाधड़ी की शिकायतें राष्ट्रीय साइबर अपराध पोर्टल पर" : "financial fraud complaints on the national cyber crime portal"}</p>
          <p className="display mt-6 text-5xl"><CountUp to={22845} prefix="₹" /> {lang === "hi" ? "करोड़" : "crore"}</p>
          <p className="mt-2 text-muted">{lang === "hi" ? "का नुकसान बताया गया" : "reported lost"}</p>
          <p className="mt-6 text-xs text-muted">{lang === "hi" ? "स्रोत: गृह मंत्रालय, लोकसभा उत्तर, 22 जुलाई 2025" : "Source: Ministry of Home Affairs, Lok Sabha reply, 22 July 2025"}</p>
        </Card>

        <Card className="flex flex-col p-8">
          <Image src="/art3d/phone.png" alt="" width={96} height={96} className="size-24 object-contain mix-blend-multiply" />
          <h2 className="mt-4 text-2xl font-bold">{t("home.family")}</h2>
          <p className="mt-2 flex-1 text-muted">{t("home.family.sub")}</p>
          <ButtonLink href="/report?category=money&behalf=1" variant="ink" className="mt-6 self-start">
            {t("home.family.go")} <ArrowRight className="size-4" />
          </ButtonLink>
        </Card>

        <Card className="flex flex-col p-8">
          <Image src="/art3d/book.png" alt="" width={96} height={96} className="size-24 object-contain mix-blend-multiply" />
          <h2 className="mt-4 text-2xl font-bold">{t("playbook.title")}</h2>
          <ul className="mt-3 flex-1 space-y-2.5">
            {PLAYBOOK.slice(2, 5).map((p) => (
              <li key={p.type} className="flex gap-2 text-[0.95rem]"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-saffron" />{pick(p.truth)}</li>
            ))}
          </ul>
          <Link href="/playbook" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-saffron-deep hover:underline">
            {t("nav.playbook")} <ArrowRight className="size-4" />
          </Link>
        </Card>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <div className="relative overflow-hidden rounded-[30px] bg-ink px-8 py-12 text-white sm:px-12">
          <div className="absolute -right-20 -top-24 size-80 rounded-full bg-saffron/30 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-mint/20 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="display text-[clamp(2rem,4vw,3rem)]">{t("sos.title")}</h2>
              <p className="mt-3 max-w-xl text-white/70">{t("sos.sub")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="tel:1930" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-sos px-7 text-lg font-bold">
                <Phone className="size-5" /> {t("sos.call")}
              </a>
              <Link href="/report?category=money" className="cta-gradient inline-flex min-h-14 items-center gap-2 rounded-full px-7 text-lg font-bold">
                <Mic className="size-5" /> {t("home.speak")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** "Say what happened" cycling through all eleven languages the app listens to. */
function RotatingHello() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % VOICE_LANGS.length), 1800);
    return () => clearInterval(id);
  }, []);
  const l = VOICE_LANGS[i];
  return (
    <span className="inline-flex items-center gap-3 rounded-full bg-card py-1.5 pl-1.5 pr-5 ring-1 ring-line">
      <span className="rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">{VOICE_LANGS.length} languages</span>
      <span key={l.code} className="rise text-[0.95rem] font-semibold" lang={l.bcp47}>
        {l.hello} <span className="font-normal text-muted">· {l.native}</span>
      </span>
    </span>
  );
}
