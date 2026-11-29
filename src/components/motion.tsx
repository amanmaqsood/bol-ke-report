"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "./ui";

// Small motion pieces. All are plain SVG and CSS, all stop for people who
// prefer reduced motion, and none of them blocks reading the page.

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    // Safety net: content must never stay hidden if the observer misses.
    const fallback = window.setTimeout(() => setSeen(true), 3500);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, [threshold]);
  return { ref, seen };
}

/** Rises into view once, with an optional stagger. */
export function Reveal({ children, delay = 0, className, as: Tag = "div" }: { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li" }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.15);
  return (
    <Tag ref={ref as never} className={cn("reveal", seen && "is-in", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** Counts up to a number when it scrolls into view. */
export function CountUp({ to, prefix = "", suffix = "", duration = 1400, className }: { to: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const { ref, seen } = useInView<HTMLSpanElement>(0.4);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(to);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / duration));
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return (
    <span ref={ref} className={className}>
      {prefix}
      {v.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** A card that lights up softly under the pointer. */
export function Spotlight({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn("spotlight", className)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}

/** Three slow voice ribbons drifting behind a hero. */
export function VoiceRibbons({ className }: { className?: string }) {
  const wave = (amp: number, len: number, y: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x <= 2880; x += len / 2) {
      const up = (x / (len / 2)) % 2 === 0;
      d += ` Q ${x + len / 4} ${y + (up ? -amp : amp)} ${x + len / 2} ${y}`;
    }
    return d;
  };
  return (
    <svg className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="rib-a" x1="0" x2="1">
          <stop offset="0" stopColor="#ff9a3d" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ff9a3d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rib-b" x1="0" x2="1">
          <stop offset="0" stopColor="#7c5cf0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#7c5cf0" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ff9a3d" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="ribbon ribbon-slow">
        <path d={wave(46, 480, 380)} fill="none" stroke="url(#rib-a)" strokeWidth="2.5" />
      </g>
      <g className="ribbon ribbon-mid">
        <path d={wave(30, 360, 420)} fill="none" stroke="url(#rib-b)" strokeWidth="2" />
      </g>
      <g className="ribbon ribbon-fast">
        <path d={wave(64, 640, 450)} fill="none" stroke="url(#rib-a)" strokeWidth="1.5" strokeDasharray="2 10" />
      </g>
    </svg>
  );
}

/** 3D objects floating at different depths; they lean with the pointer. */
export function FloatingObjects({ items }: { items: { src: string; className: string; depth: number; size: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--px", String(x));
      el.style.setProperty("--py", String(y));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {items.map((it, i) => (
        <div
          key={i}
          className={cn("absolute", it.className)}
          style={{ transform: `translate3d(calc(var(--px, 0) * ${it.depth * 40}px), calc(var(--py, 0) * ${it.depth * 40}px), 0)`, transition: "transform 300ms ease-out" }}
        >
          <Image src={it.src} alt="" width={it.size} height={it.size} className="float mix-blend-multiply" style={{ width: it.size, height: it.size, animationDelay: `${i * -1.3}s` }} />
        </div>
      ))}
    </div>
  );
}

/** A radar dish drawn in SVG: a rotating sweep and blips that pulse as it passes. */
export function RadarSweep({ className, blips = DEFAULT_BLIPS }: { className?: string; blips?: { a: number; r: number; hot?: boolean }[] }) {
  return (
    <div className={cn("relative aspect-square", className)} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="rad-bg">
            <stop offset="0" stopColor="#ecfdf3" />
            <stop offset="1" stopColor="#ffffff" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="96" fill="url(#rad-bg)" stroke="#cdebd8" />
        {[72, 48, 24].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#cdebd8" strokeDasharray="2 4" />
        ))}
        <path d="M100 4V196M4 100H196" stroke="#e3f3e9" />
      </svg>
      <div className="radar-sweep absolute inset-[2%] rounded-full" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        {blips.map((b, i) => {
          const rad = ((b.a - 90) * Math.PI) / 180;
          const x = Math.round((100 + Math.cos(rad) * b.r) * 100) / 100;
          const y = Math.round((100 + Math.sin(rad) * b.r) * 100) / 100;
          const delay = `${Math.round((b.a / 360) * 4 * 100) / 100}s`;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="7" fill="none" stroke={b.hot ? "#dc2626" : "#f7821b"} strokeWidth="1.5" className="blip-ring" style={{ animationDelay: delay, transformOrigin: `${x}px ${y}px` }} />
              <circle cx={x} cy={y} r="3" fill={b.hot ? "#dc2626" : "#f7821b"} className="blip" style={{ animationDelay: delay }} />
            </g>
          );
        })}
        <circle cx="100" cy="100" r="4" fill="#15803d" />
      </svg>
    </div>
  );
}

const DEFAULT_BLIPS = [
  { a: 40, r: 60, hot: true },
  { a: 52, r: 66, hot: true },
  { a: 47, r: 54, hot: true },
  { a: 140, r: 38 },
  { a: 220, r: 70 },
  { a: 300, r: 30 },
  { a: 330, r: 80 },
];

/** An endless ticker. Items are duplicated so the loop is seamless. */
export function Ticker({ items, className }: { items: React.ReactNode[]; className?: string }) {
  return (
    <div className={cn("ticker-mask overflow-hidden", className)}>
      <div className="ticker flex w-max gap-3">
        {[...items, ...items].map((it, i) => (
          <div key={i} className="shrink-0" aria-hidden={i >= items.length}>
            {it}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A rubber stamp that lands on the page. */
export function Stamp({ label, sub, className }: { label: string; sub?: string; className?: string }) {
  return (
    <div className={cn("stamp pointer-events-none select-none", className)} aria-hidden="true">
      <svg viewBox="0 0 220 220" className="h-full w-full">
        <defs>
          <path id="stamp-arc" d="M110 110 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
        </defs>
        <circle cx="110" cy="110" r="100" fill="none" stroke="#15803d" strokeWidth="6" />
        <circle cx="110" cy="110" r="88" fill="none" stroke="#15803d" strokeWidth="1.5" strokeDasharray="3 5" />
        <text fill="#15803d" fontSize="13" fontWeight="700">
          <textPath href="#stamp-arc" startOffset="0" textLength="480" lengthAdjust="spacing">{sub ?? "BOL KE REPORT · PROTOTYPE · BOL KE REPORT · PROTOTYPE ·"}</textPath>
        </text>
        <rect x="48" y="93" width="124" height="34" rx="6" fill="#15803d" />
        <text x="110" y="116.5" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="800" letterSpacing="1.5">{label}</text>
      </svg>
    </div>
  );
}

/** A live waveform that follows the speaker's loudness. */
export function LiveWave({ level, active, bars = 28, className }: { level: number; active: boolean; bars?: number; className?: string }) {
  const [hist, setHist] = useState<number[]>(() => Array(bars).fill(0.08));
  useEffect(() => {
    if (!active) {
      setHist(Array(bars).fill(0.08));
      return;
    }
    setHist((h) => [...h.slice(1), Math.max(0.08, Math.min(1, level * 1.4 + Math.random() * 0.06))]);
  }, [level, active, bars]);
  return (
    <div className={cn("flex h-16 items-center justify-center gap-[3px]", className)} aria-hidden="true">
      {hist.map((v, i) => {
        const mid = 1 - Math.abs(i - bars / 2) / (bars / 2);
        return (
          <span
            key={i}
            className="w-[4px] rounded-full bg-gradient-to-t from-saffron to-mint transition-[height] duration-100"
            style={{ height: `${Math.max(6, v * 64 * (0.45 + mid * 0.55))}px`, opacity: active ? 0.55 + mid * 0.45 : 0.35 }}
          />
        );
      })}
    </div>
  );
}
