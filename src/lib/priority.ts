import type { Facts } from "./types";

// How urgently a cyber cell should look at a report. Time since the money
// left matters most: the sooner a bank hears, the better its chance to hold
// the money. Amount, repeat UPI IDs and complete details add to the score.

export interface PriorityInput {
  facts: Facts;
  /** Minutes since the money left, when known. */
  minutesSince?: number;
  clusterCount: number;
  hasUtr: boolean;
  hasEvidence: boolean;
}

export type PriorityLevel = "critical" | "high" | "normal";

export function priorityScore(p: PriorityInput): { score: number; level: PriorityLevel; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const m = p.minutesSince;
  if (m !== undefined) {
    if (m <= 120) {
      score += 45;
      reasons.push("Money left under 2 hours ago");
    } else if (m <= 24 * 60) {
      score += 28;
      reasons.push("Money left today");
    } else if (m <= 72 * 60) {
      score += 12;
    }
  }
  const amt = p.facts.amount ?? 0;
  if (amt > 0) {
    const a = Math.min(25, Math.round(Math.log10(amt) * 5));
    score += a;
    if (amt >= 100000) reasons.push("Amount over ₹1 lakh");
  }
  if (p.clusterCount >= 5) {
    score += 18;
    reasons.push(`UPI ID already in ${p.clusterCount} reports`);
  } else if (p.clusterCount > 0) {
    score += 8;
  }
  if (p.hasUtr) score += 6;
  if (p.hasEvidence) score += 4;
  if (p.facts.scamType === "digital_arrest" || p.facts.scamType === "sextortion") {
    score += 8;
    reasons.push("Victim may still be under pressure");
  }
  score = Math.min(100, score);
  return { score, level: score >= 70 ? "critical" : score >= 45 ? "high" : "normal", reasons };
}

/** Which details an investigator needs, and whether they are present. */
export function completeness(facts: Facts, utr?: string, evidence?: boolean) {
  const items = [
    { key: "amount", ok: facts.amount !== undefined },
    { key: "handle", ok: Boolean(facts.handle) },
    { key: "utr", ok: Boolean(utr && /^\d{12}$/.test(utr)) },
    { key: "when", ok: Boolean(facts.when) },
    { key: "evidence", ok: Boolean(evidence) },
  ];
  return { items, ratio: items.filter((i) => i.ok).length / items.length };
}
