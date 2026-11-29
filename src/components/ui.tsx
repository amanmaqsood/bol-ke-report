"use client";
import Link from "next/link";
import { forwardRef } from "react";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ink" | "ghost" | "sos" | "quiet"; size?: "md" | "lg" };

const styles = {
  primary: "bg-saffron text-ink hover:bg-[#f6a865] shadow-[0_10px_24px_-12px_rgb(242_153_74/0.9)]",
  ink: "bg-ink text-paper hover:bg-ink-2",
  ghost: "bg-transparent text-ink ring-1 ring-line hover:bg-paper-2",
  sos: "bg-sos text-white hover:bg-[#b02020]",
  quiet: "bg-paper-2 text-ink hover:bg-[#e3dccb]",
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
  // A speech bubble whose tail points down like a shield, holding a voice wave.
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M8 6h24a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4h-8l-4 6-4-6H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="#0e1a33" />
      <g stroke="#f2994a" strokeWidth="2.6" strokeLinecap="round">
        <path d="M12 16v2" />
        <path d="M16.5 12.5v9" />
        <path d="M21 14.5v5" />
        <path d="M25.5 11.5v11" />
        <path d="M30 16v2" />
      </g>
    </svg>
  );
}
