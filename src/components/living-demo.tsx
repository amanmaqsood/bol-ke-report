"use client";
import { useEffect, useState } from "react";
import { ArrowUpDown, Check, Coins, MessageCircle, Mic, ScanLine } from "lucide-react";
import { useApp } from "./app-provider";
import { IconTile, Mark, cn } from "./ui";

// The home page hero: a phone that hears a Hinglish sentence and turns it,
// fact by fact, into the cards the complaint is built from. It loops, and it
// shows the finished state straight away for people who prefer less motion.

const SAY = {
  en: "Telegram pe job ke liye 18000 PhonePe se bhej diye, rahul.k@ybl ko",
  hi: "टेलीग्राम पे जॉब के लिए 18000 फोनपे से भेज दिए, rahul.k@ybl को",
};

const CARDS = [
  { key: "amount", icon: Coins, tone: "saffron", label: { en: "Amount", hi: "रकम" }, value: "₹18,000" },
  { key: "app", icon: ArrowUpDown, tone: "violet", label: { en: "Paid through", hi: "किससे भेजे" }, value: "PhonePe" },
  { key: "platform", icon: MessageCircle, tone: "sky", label: { en: "Started on", hi: "कहाँ से शुरू" }, value: "Telegram" },
  { key: "handle", icon: ScanLine, tone: "green", label: { en: "UPI ID", hi: "UPI ID" }, value: "rahul.k@ybl" },
] as const;

// Phase timeline in ms: type the sentence, listen, reveal cards, confirm, hold.
const TYPE_MS = 2600;
const CARD_GAP = 450;

export function LivingDemo() {
  const { lang, pick } = useApp();
  const text = pick(SAY);
  const [t, setT] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      setT((now - start) % 9500);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lang]);

  const time = reduced ? 9000 : t;
  const typed = text.slice(0, Math.floor((Math.min(time, TYPE_MS) / TYPE_MS) * text.length));
  const listening = time < TYPE_MS + 300;
  const shown = CARDS.filter((_, i) => time > TYPE_MS + 400 + i * CARD_GAP).length;
  const confirmed = time > TYPE_MS + 400 + CARDS.length * CARD_GAP + 300;

  return (
    <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-0">
      {/* Phone */}
      <div className="float relative mx-auto w-[280px] rounded-[46px] bg-ink p-2.5 shadow-[var(--shadow-lift)] md:w-[300px]">
        <div className="relative overflow-hidden rounded-[38px] bg-card">
          <div className="mx-auto mt-2.5 h-6 w-24 rounded-full bg-ink" />
          <div className="flex items-center justify-between px-5 pt-4">
            <span className="flex items-center gap-2 text-sm font-bold"><Mark className="size-5" /> Bol Ke Report</span>
            <span className="text-muted">•••</span>
          </div>
          <div className="min-h-[124px] px-5 pt-5">
            <div className="rounded-2xl rounded-tl-md bg-violet-soft px-4 py-3 text-[0.95rem] leading-snug text-ink">
              {typed || " "}
              {listening && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-violet" />}
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 py-5">
            <Wave active={listening} />
            <span className={cn("relative grid size-16 place-items-center rounded-full bg-card shadow-[0_0_0_10px_rgb(34_197_94/0.10),0_8px_20px_-6px_rgb(15_23_41/0.25)]")}>
              {listening && <span className="orb-ring absolute inset-0 rounded-full bg-mint/30" />}
              <Mic className="relative size-7 text-held" />
            </span>
            <Wave active={listening} />
          </div>
          <p className="text-center text-sm text-muted">{listening ? (lang === "hi" ? "सुन रहे हैं…" : "Listening…") : lang === "hi" ? "समझ गए" : "Got it"}</p>
          <div className="px-5 pb-6 pt-4">
            <div className={cn("flex items-center gap-2.5 rounded-2xl px-4 py-3 font-semibold transition-all duration-500", confirmed ? "bg-held-soft text-held" : "bg-paper-2 text-muted")}>
              <span className={cn("grid size-6 place-items-center rounded-full text-white transition-colors", confirmed ? "bg-held" : "bg-line")}>
                <Check className="size-4" />
              </span>
              {lang === "hi" ? "बातें पक्की हुईं" : "Facts confirmed"}
            </div>
          </div>
        </div>
      </div>

      {/* Cards with connectors */}
      <div className="relative md:pl-16">
        <svg className="pointer-events-none absolute -left-2 top-0 hidden h-full w-20 md:block" viewBox="0 0 80 400" preserveAspectRatio="none" aria-hidden="true">
          {CARDS.map((_, i) =>
            i < shown ? (
              <path key={`${i}-${Math.floor(t / 9500)}`} className="draw" d={`M0 200 C 40 200, 40 ${50 + i * 100}, 80 ${50 + i * 100}`} fill="none" stroke="#22c55e" strokeWidth="2" strokeOpacity="0.55" />
            ) : null,
          )}
          <circle cx="0" cy="200" r="5" fill="#22c55e" />
        </svg>
        <ul className="grid gap-3">
          {CARDS.map((c, i) => {
            const Icon = c.icon;
            const on = i < shown;
            return (
              <li
                key={c.key}
                className={cn(
                  "flex items-center gap-4 rounded-[20px] bg-card p-4 ring-1 ring-line shadow-[var(--shadow-card)] transition-all duration-500",
                  on ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0",
                )}
              >
                <IconTile tone={c.tone}><Icon className="size-6" /></IconTile>
                <span>
                  <span className="block text-sm text-muted">{c.label[lang]}</span>
                  <span className={cn("block text-xl font-bold", c.key === "handle" && "font-mono text-lg")}>{c.value}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Wave({ active }: { active: boolean }) {
  const h = [10, 18, 26, 16, 22, 12];
  return (
    <span className="flex h-7 items-center gap-1" aria-hidden="true">
      {h.map((v, i) => (
        <span
          key={i}
          className={cn("w-1 rounded-full bg-mint", active && "wave-bar")}
          style={{ height: v, animationDelay: `${i * 0.1}s`, opacity: active ? 1 : 0.35 }}
        />
      ))}
    </span>
  );
}
