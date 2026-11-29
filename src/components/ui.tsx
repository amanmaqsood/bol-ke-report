"use client";
import Link from "next/link";
import { forwardRef } from "react";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ink" | "ghost" | "sos" | "quiet" | "green"; size?: "md" | "lg" };

const styles = {
  primary: "cta-gradient text-white shadow-[var(--shadow-cta)] hover:brightness-105",
  ink: "bg-ink text-white hover:bg-ink-2",
  ghost: "bg-card text-ink ring-1 ring-line hover:bg-paper-2",
  sos: "bg-sos text-white hover:bg-[#b91c1c]",
  quiet: "bg-paper-2 text-ink hover:bg-[#ebe7df]",
  green: "bg-held text-white hover:bg-[#126b33]",
};

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = "ink", size = "md", className, ...rest }, ref) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none select-none",
        size === "lg" ? "min-h-14 px-7 text-lg" : "min-h-11 px-5 text-[0.98rem]",
        styles[variant],
        className,
      )}
      {...rest}
    />
  );
});

export function ButtonLink({ href, variant = "ink", size = "md", className, children, ...rest }: React.ComponentProps<typeof Link> & { variant?: keyof typeof styles; size?: "md" | "lg" }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors select-none",
        size === "lg" ? "min-h-14 px-7 text-lg" : "min-h-11 px-5 text-[0.98rem]",
        styles[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function Card({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[var(--radius-card)] bg-card ring-1 ring-line shadow-[var(--shadow-card)]", className)} {...rest} />;
}

export function Pill({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", className)} {...rest} />;
}

export function Mark({ className }: { className?: string }) {
  // Five voice bars rising in saffron: the sound of someone speaking.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bkr-mark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a3d" />
          <stop offset="1" stopColor="#ea6c06" />
        </linearGradient>
      </defs>
      <g fill="url(#bkr-mark)">
        <rect x="2" y="12" width="4" height="8" rx="2" />
        <rect x="8.5" y="6" width="4" height="20" rx="2" />
        <rect x="15" y="10" width="4" height="12" rx="2" />
        <rect x="21.5" y="3" width="4" height="26" rx="2" />
        <rect x="28" y="12.5" width="3" height="7" rx="1.5" opacity="0.7" />
      </g>
    </svg>
  );
}

const TILE = {
  saffron: "bg-saffron-soft text-saffron-deep",
  green: "bg-held-soft text-held",
  violet: "bg-violet-soft text-violet",
  sky: "bg-sky-soft text-sky",
  red: "bg-sos-soft text-sos",
};

export function IconTile({ tone = "saffron", className, children }: { tone?: keyof typeof TILE; className?: string; children: React.ReactNode }) {
  return <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", TILE[tone], className)}>{children}</span>;
}
