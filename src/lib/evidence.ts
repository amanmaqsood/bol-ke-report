import type { Draft, LogEntry, LogType } from "./types";

// A hash-chained evidence log. Each entry's hash covers the previous hash,
// so changing or removing any step breaks every hash after it.

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const GENESIS = "0".repeat(64);

export async function buildLog(draft: Draft, submittedAt: number, ref: string): Promise<LogEntry[]> {
  const marks = draft.marks ?? {};
  const steps: { type: LogType; at?: number; detail: string }[] = [
    { type: "story", at: marks.story, detail: `Story captured (${draft.story.length} characters, ${draft.voiceLang ?? draft.lang})` },
    { type: "confirmed", at: marks.confirmed, detail: `Facts confirmed by the citizen: ${draft.confirmed.join(", ") || "none"}` },
    { type: "evidence", at: marks.evidence, detail: draft.evidence?.sha256 ? `Screenshot fingerprint ${draft.evidence.sha256}` : "No screenshot added" },
    { type: "drafted", at: marks.drafted, detail: draft.complaint ? `Complaint text fingerprint ${await sha256Hex(draft.complaint)}` : "No complaint text" },
    { type: "consent", at: marks.consent, detail: draft.onBehalf ? `Spoken consent recorded: ${draft.onBehalf.consent ? "yes" : "no"}` : "Filed by the victim" },
    { type: "submitted", at: submittedAt, detail: `Submitted as ${ref}` },
  ];
  const out: LogEntry[] = [];
  let prev = GENESIS;
  for (const s of steps) {
    const at = s.at ?? submittedAt;
    const hash = await sha256Hex(`${prev}|${s.type}|${at}|${s.detail}`);
    out.push({ type: s.type, at, detail: s.detail, prev, hash });
    prev = hash;
  }
  return out;
}

/** Recomputes every hash. Returns the index of the first broken entry, or -1. */
export async function verifyLog(log: LogEntry[]): Promise<number> {
  let prev = GENESIS;
  for (let i = 0; i < log.length; i++) {
    const e = log[i];
    const hash = await sha256Hex(`${prev}|${e.type}|${e.at}|${e.detail}`);
    if (e.prev !== prev || e.hash !== hash) return i;
    prev = hash;
  }
  return -1;
}
