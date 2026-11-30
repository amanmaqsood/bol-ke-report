import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { extractFacts } from "../src/lib/extract";
import { CASES, type Case } from "./cases";

// Scores the rule-based extractor (the path that runs with no AI key) against
// hand-labelled sentences. Run `npm run bench` to rewrite bench/results.md.

const NOW = new Date(2026, 10, 29, 12, 0, 0);
type Field = keyof Case["expect"];
const FIELDS: Field[] = ["amount", "app", "platform", "handle", "date", "scamType"];

function got(c: Case, f: Field) {
  const facts = extractFacts(c.text, NOW);
  return f === "date" ? facts.when?.date : (facts as Record<string, unknown>)[f];
}

describe("extraction benchmark", () => {
  const rows: { group: string; field: Field; ok: boolean; text: string; want: unknown; got: unknown }[] = [];
  for (const c of CASES) for (const f of FIELDS) if (c.expect[f] !== undefined) {
    const g = got(c, f);
    rows.push({ group: c.group, field: f, ok: g === c.expect[f], text: c.text, want: c.expect[f], got: g });
  }

  it("scores every labelled field", () => {
    const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
    const total = rows.filter((r) => r.ok).length;
    const byField = FIELDS.map((f) => {
      const rs = rows.filter((r) => r.field === f);
      return `| ${f} | ${rs.filter((r) => r.ok).length} / ${rs.length} | ${pct(rs.filter((r) => r.ok).length, rs.length)} |`;
    });
    const groups = [...new Set(CASES.map((c) => c.group))];
    const byGroup = groups.map((g) => {
      const rs = rows.filter((r) => r.group === g);
      return `| ${g} | ${CASES.filter((c) => c.group === g).length} | ${rs.filter((r) => r.ok).length} / ${rs.length} | ${pct(rs.filter((r) => r.ok).length, rs.length)} |`;
    });
    const misses = rows.filter((r) => !r.ok).map((r) => `| ${r.group} | ${r.field} | ${String(r.want)} | ${r.got === undefined ? "not found" : String(r.got)} | ${r.text} |`);
    const md = [
      "# Extraction benchmark",
      "",
      `Rule-based extractor only (the path that works with no AI key). ${CASES.length} hand-labelled sentences, ${rows.length} labelled fields. "Today" is fixed at 29 Nov 2026 so relative dates are reproducible.`,
      "",
      "These are typed transcripts, not audio, so they measure fact extraction, not speech recognition. The sentences and labels were written by the developer, so this is a regression check, not an independent evaluation. With an OpenAI key the model's reading is laid over these rules, and the citizen confirms every fact by voice before it is saved.",
      "",
      `**Overall: ${total} / ${rows.length} fields correct (${pct(total, rows.length)}).**`,
      "",
      "| Field | Correct | Accuracy |",
      "| --- | --- | --- |",
      ...byField,
      "",
      "| Group | Sentences | Correct fields | Accuracy |",
      "| --- | --- | --- | --- |",
      ...byGroup,
      "",
      "## Misses",
      "",
      misses.length ? "| Group | Field | Expected | Got | Sentence |\n| --- | --- | --- | --- | --- |\n" + misses.join("\n") : "None.",
      "",
      "Reproduce with `npm run bench`.",
      "",
    ].join("\n");
    if (process.env.BENCH_WRITE) writeFileSync(new URL("./results.md", import.meta.url), md);
    console.log(md.split("## Misses")[0]);
    expect(total / rows.length).toBeGreaterThan(0.6);
  });
});
