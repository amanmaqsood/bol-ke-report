import type { ScamType } from "./types";

// Scam Radar. Every record here is synthetic, generated from a fixed seed so
// the demo is the same on every machine. It shows how separate reports about
// one UPI ID could warn the next person before they pay.

export interface RadarReport {
  handle: string;
  type: ScamType;
  amount: number;
  city: string;
  daysAgo: number;
}

export interface RadarResult {
  query: string;
  handle: string | null;
  count: number;
  total: number;
  types: { type: ScamType; count: number }[];
  cities: string[];
  firstSeenDaysAgo: number | null;
  lastSeenDaysAgo: number | null;
  level: "none" | "watch" | "high";
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITIES = ["Patna", "Indore", "Madurai", "Kolkata", "Bengaluru", "Jaipur", "Lucknow", "Pune", "Guwahati", "Bhopal", "Surat", "Ranchi"];

/** Clusters: handle, scam type, number of reports, typical amount. */
const CLUSTERS: [string, ScamType, number, number][] = [
  ["rahul.k@ybl", "job", 14, 9000],
  ["olxbuyer.pay@okaxis", "upi_collect", 9, 11000],
  ["kyc.update.desk@paytm", "kyc", 11, 24000],
  ["+91 90000 18234", "digital_arrest", 6, 140000],
  ["tradewin.profit@axl", "investment", 8, 65000],
  ["refund.helpdesk@ibl", "customer_care", 7, 15000],
  ["@priya.x.official", "sextortion", 5, 20000],
  ["quickloan.recovery@ybl", "loan_app", 10, 6000],
  ["kbc.lucky@okhdfcbank", "lottery", 4, 12500],
];

let cache: RadarReport[] | null = null;

export function radarReports(): RadarReport[] {
  if (cache) return cache;
  const rand = mulberry32(1930);
  const out: RadarReport[] = [];
  for (const [handle, type, n, typical] of CLUSTERS) {
    for (let i = 0; i < n; i++) {
      out.push({
        handle,
        type,
        amount: Math.round((typical * (0.4 + rand() * 1.2)) / 100) * 100,
        city: CITIES[Math.floor(rand() * CITIES.length)],
        daysAgo: Math.floor(rand() * 21),
      });
    }
  }
  cache = out;
  return out;
}

export function normaliseHandle(q: string): string {
  const t = q.trim().toLowerCase().replace(/\s+/g, "");
  const digits = t.replace(/\D/g, "");
  if (!t.includes("@") && digits.length >= 10) {
    const d = digits.slice(-10);
    return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  }
  return t.startsWith("@") ? t : t;
}

export function checkHandle(query: string, extra: RadarReport[] = []): RadarResult {
  const key = normaliseHandle(query).replace(/\s+/g, "");
  const all = [...radarReports(), ...extra];
  const hits = key.length >= 3 ? all.filter((r) => r.handle.toLowerCase().replace(/\s+/g, "") === key) : [];
  const byType = new Map<ScamType, number>();
  hits.forEach((h) => byType.set(h.type, (byType.get(h.type) ?? 0) + 1));
  const days = hits.map((h) => h.daysAgo);
  return {
    query,
    handle: hits[0]?.handle ?? null,
    count: hits.length,
    total: hits.reduce((s, h) => s + h.amount, 0),
    types: [...byType.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
    cities: [...new Set(hits.map((h) => h.city))].slice(0, 5),
    firstSeenDaysAgo: days.length ? Math.max(...days) : null,
    lastSeenDaysAgo: days.length ? Math.min(...days) : null,
    level: hits.length >= 5 ? "high" : hits.length > 0 ? "watch" : "none",
  };
}

/** The busiest clusters, for the radar overview. */
export function topClusters(limit = 6) {
  const map = new Map<string, { handle: string; type: ScamType; count: number; total: number; lastSeen: number }>();
  for (const r of radarReports()) {
    const c = map.get(r.handle) ?? { handle: r.handle, type: r.type, count: 0, total: 0, lastSeen: 99 };
    c.count++;
    c.total += r.amount;
    c.lastSeen = Math.min(c.lastSeen, r.daysAgo);
    map.set(r.handle, c);
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

export function reportsThisWeek() {
  return radarReports().filter((r) => r.daysAgo < 7).length;
}
