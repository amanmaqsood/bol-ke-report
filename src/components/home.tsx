"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Mic, ShieldAlert, UsersRound } from "lucide-react";
import { useApp } from "./app-provider";
import { SosLane } from "./sos";
import { ButtonLink, Card, Pill } from "./ui";
import { QUICK_STARTS } from "@/lib/scams";
import { PLAYBOOK } from "@/lib/playbook";
import { reportsThisWeek } from "@/lib/radar";

export function Home() {
  const { t, pick } = useApp();
  const router = useRouter();
  const [q, setQ] = useState("");
  const week = reportsThisWeek();

  return (
    <>
      <SosLane />

      <section className="relative overflow-hidden bg-ink text-paper">
        <Image
          src="/art/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/10" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:pb-24">
          <div className="rise">
            <p className="eyebrow text-saffron">{t("home.kicker")}</p>
            <h1 className="display mt-4 text-[clamp(2.7rem,7vw,5.2rem)]">
              {t("home.title")}
              <span className="block text-paper/70">{t("home.title2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-paper/80">{t("home.sub")}</p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                href="/report?category=money&listen=1"
                className="group flex items-center gap-4 rounded-full bg-saffron py-2.5 pl-2.5 pr-7 text-ink shadow-[0_18px_40px_-16px_rgb(242_153_74/0.95)] transition-colors hover:bg-[#f6a865]"
              >
                <span className="grid size-14 place-items-center rounded-full bg-ink text-saffron transition-transform group-hover:scale-105">
                  <Mic className="size-7" />
                </span>
                <span className="leading-tight">
                  <span className="block text-xl font-bold">{t("home.speak")}</span>
                  <span className="block text-sm font-medium text-ink/70">{t("home.speak.sub")}</span>
                </span>
              </Link>
              <Link href="/report?category=other" className="group text-left">
                <span className="flex items-center gap-1.5 font-semibold text-paper underline-offset-4 group-hover:underline">
                  {t("home.other")} <ArrowRight className="size-4" />
                </span>
                <span className="text-sm text-paper/60">{t("home.other.sub")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <Card className="-mt-10 relative p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold">{t("home.quick")}</h2>
            <p className="secondary text-sm text-muted">{t("home.quick.note")}</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_STARTS.map((s) => (
              <Link
                key={s.id}
                href={`/report?sample=${s.id}`}
                className="group flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3.5 ring-1 ring-line transition hover:-translate-y-0.5 hover:bg-paper-2"
              >
                <span className="font-semibold leading-snug">{pick(s.label)}</span>
                <ArrowRight className="size-4 shrink-0 text-saffron-deep transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="mx-auto mt-16 grid max-w-6xl gap-6 px-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink p-7 text-paper sm:p-9">
          <Image src="/art/radar.jpg" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-right opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/30" />
          <div className="relative max-w-md">
            <Pill className="bg-white/10 text-saffron">
              <ShieldAlert className="size-3.5" /> {t("nav.radar")}
            </Pill>
            <h2 className="display mt-4 text-4xl">{t("home.check.title")}</h2>
            <p className="mt-3 text-paper/75">{t("home.check.sub")}</p>
            <form
              className="mt-6 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/radar?q=${encodeURIComponent(q.trim())}`);
              }}
            >
              <label className="sr-only" htmlFor="home-check">
                {t("radar.ph")}
              </label>
              <input
                id="home-check"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("home.check.ph")}
                className="min-h-12 w-full rounded-full bg-paper px-5 font-mono text-[0.95rem] text-ink placeholder:text-muted"
              />
              <button className="min-h-12 shrink-0 rounded-full bg-saffron px-6 font-bold text-ink">{t("home.check.go")}</button>
            </form>
            <p className="mt-4 text-sm text-paper/60">
              <span className="font-mono text-saffron">{week}</span> {t("home.week")} · <span className="italic">{t("home.sample")}</span>
            </p>
          </div>
        </div>

        <Card className="p-7 sm:p-9">
          <h2 className="eyebrow text-saffron-deep">{t("home.how")}</h2>
          <ol className="mt-5 space-y-6">
            {([1, 2, 3] as const).map((n) => (
              <li key={n} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-mono text-saffron">{n}</span>
                <div>
                  <h3 className="text-xl font-bold">{t(`home.how.${n}`)}</h3>
                  <p className="mt-1 text-muted">{t(`home.how.${n}d`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-7 border-t border-line pt-5 text-[0.95rem] text-muted">{t("home.compare")}</p>
        </Card>
      </section>

      <section className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 lg:grid-cols-[1fr_1.1fr]">
        <Card className="flex flex-col overflow-hidden sm:flex-row">
          <div className="relative min-h-48 sm:w-2/5">
            <Image src="/art/files.jpg" alt="" fill sizes="(min-width:640px) 20vw, 100vw" className="object-cover" />
          </div>
          <div className="flex-1 p-7">
            <UsersRound className="size-6 text-saffron-deep" />
            <h2 className="mt-3 text-2xl font-bold">{t("home.family")}</h2>
            <p className="mt-2 text-muted">{t("home.family.sub")}</p>
            <ButtonLink href="/report?category=money&behalf=1" variant="ink" className="mt-5">
              {t("home.family.go")} <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </Card>

        <Card className="p-7">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold">{t("playbook.title")}</h2>
            <Link href="/playbook" className="flex items-center gap-1 text-sm font-semibold text-saffron-deep hover:underline">
              {t("nav.playbook")} <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {PLAYBOOK.slice(0, 4).map((p) => (
              <li key={p.type} className="py-3">
                <p className="font-semibold">{pick(p.truth)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </>
  );
}
