"use client";
import type { Draft, Report } from "./types";

// Everything a citizen enters stays on their own device. Drafts autosave on
// every step, so a dropped call or a closed tab loses nothing.

const DRAFT = "bkr.draft";
const REPORTS = "bkr.reports";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the flow still works in memory */
  }
}

export const store = {
  getDraft: () => read<Draft | null>(DRAFT, null),
  saveDraft: (d: Draft) => write(DRAFT, { ...d, evidence: d.evidence ? { ...d.evidence, previewUrl: undefined } : undefined, updatedAt: Date.now() }),
  clearDraft: () => window.localStorage.removeItem(DRAFT),
  reports: () => read<Report[]>(REPORTS, []),
  addReport: (r: Report) => write(REPORTS, [r, ...read<Report[]>(REPORTS, []).filter((x) => x.ref !== r.ref)]),
  report: (ref: string) => read<Report[]>(REPORTS, []).find((r) => r.ref.toLowerCase() === ref.trim().toLowerCase()) ?? null,
};

export function newDraft(category: Draft["category"], lang: Draft["lang"]): Draft {
  return {
    id: Math.random().toString(36).slice(2, 10),
    category,
    lang,
    story: "",
    facts: {},
    confirmed: [],
    skipped: [],
    updatedAt: Date.now(),
  };
}
