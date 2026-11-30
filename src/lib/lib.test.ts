import { describe, expect, it } from "vitest";
import { findNumbers, formatINR } from "./numbers";
import { extractFacts, findAmount, findHandle, findWhen } from "./extract";
import { detectOnBehalf, parseIntent } from "./intents";
import { redactSecrets } from "./sensitive";
import { sectionsFor, sectionLabel } from "./legal";
import { checkHandle, radarReports } from "./radar";
import { missingFacts, readBackLines, spellHandle, templateComplaint } from "./describe";
import type { Draft } from "./types";

const NOW = new Date(2026, 10, 29, 12, 0, 0); // 29 Nov 2026

describe("numbers", () => {
  it.each([
    ["18000", 18000],
    ["18,000", 18000],
    ["1,20,000", 120000],
    ["18k", 18000],
    ["atharah hazaar", 18000],
    ["18 thousand", 18000],
    ["dedh lakh", 150000],
    ["saade teen hazaar", 3500],
    ["das hazaar paanch sau", 10500],
    ["ek lakh bees hazaar", 120000],
    ["अठारह हज़ार", 18000],
    ["१८०००", 18000],
    ["2.5 lakh", 250000],
    ["twenty five thousand", 25000],
  ])("%s is %i", (text, value) => {
    expect(findNumbers(text)[0]?.value).toBe(value);
  });

  it("does not read the verb 'do' as two", () => {
    expect(findNumbers("paise wapas kar do")).toHaveLength(0);
    expect(findNumbers("do hazaar")[0].value).toBe(2000);
  });

  it("formats in Indian grouping", () => {
    expect(formatINR(150000)).toBe("₹1,50,000");
  });
});

describe("extract", () => {
  it("reads the headline Hinglish story", () => {
    const f = extractFacts("Telegram pe job ke liye 18000 PhonePe se bhej diye aaj subah rahul.k@ybl ko", NOW);
    expect(f).toMatchObject({ amount: 18000, app: "PhonePe", platform: "Telegram", handle: "rahul.k@ybl", scamType: "job" });
    expect(f.when).toEqual({ date: "2026-11-29", part: "morning", time: undefined });
  });

  it("reads Devanagari", () => {
    const f = extractFacts("कल शाम फोनपे से अठारह हज़ार रुपये भेजे", NOW);
    expect(f.amount).toBe(18000);
    expect(f.app).toBe("PhonePe");
    expect(f.when?.date).toBe("2026-11-28");
    expect(f.when?.part).toBe("evening");
  });

  it("ignores phone numbers, times and durations when finding the amount", () => {
    expect(findAmount("9876543210 se call aaya, 3 ghante baat hui, 4 baje 5000 bhej diye")).toBe(5000);
  });

  it("takes the last amount after a self-correction", () => {
    expect(findAmount("maine 18000 bheje, nahi nahi 8000 rupaye bheje")).toBe(8000);
  });

  it("understands spoken UPI IDs and phone numbers", () => {
    expect(findHandle("rahul dot k at the rate ybl")).toBe("rahul.k@ybl");
    expect(findHandle("number tha 98765 43210")).toBe("+91 98765 43210");
    expect(findHandle("@priya.x.official se dhamki")).toBe("@priya.x.official");
  });

  it("reads relative dates and clock times", () => {
    expect(findWhen("parso raat 9 baje", NOW)).toEqual({ date: "2026-11-27", part: "night", time: "21:00" });
    expect(findWhen("3 din pehle", NOW)?.date).toBe("2026-11-26");
    expect(findWhen("12 nov at 4:20 pm", NOW)).toEqual({ date: "2026-11-12", part: undefined, time: "16:20" });
  });

  it("spots digital arrest calls", () => {
    expect(extractFacts("CBI officer ne video call pe digital arrest bola, dedh lakh bheje").scamType).toBe("digital_arrest");
  });
});

describe("intents", () => {
  it("hears yes and no in both languages", () => {
    expect(parseIntent("haan sahi hai").kind).toBe("yes");
    expect(parseIntent("हाँ").kind).toBe("yes");
    expect(parseIntent("nahi").kind).toBe("no");
  });

  it("turns 'Nahi, 18000 nahi, 8000' into a correction", () => {
    const i = parseIntent("Nahi, 18000 nahi, 8000");
    expect(i.kind).toBe("correction");
    if (i.kind === "correction") expect(i.facts.amount).toBe(8000);
  });

  it("lets people skip and submit", () => {
    expect(parseIntent("pata nahi", "ask").kind).toBe("skip");
    expect(parseIntent("haan bhejo", "submit").kind).toBe("submit");
  });

  it("notices filing for a parent", () => {
    expect(detectOnBehalf("main apni mummy ke liye bhar raha hoon")).toBe("mother");
    expect(detectOnBehalf("telegram pe job ke liye bheje")).toBeUndefined();
  });
});

describe("sensitive", () => {
  it("hides OTPs, PINs and Aadhaar numbers", () => {
    const r = redactSecrets("usne OTP maanga, maine OTP 482913 bata diya aur aadhaar 1234 5678 9012");
    expect(r.found).toEqual(["otp", "aadhaar"]);
    expect(r.text).not.toContain("482913");
    expect(r.text).not.toContain("9012");
  });

  it("leaves a story without secrets alone", () => {
    expect(redactSecrets("18000 bheje").found).toEqual([]);
  });
});

describe("legal and radar", () => {
  it("maps types to fixed sections", () => {
    expect(sectionsFor("job").map(sectionLabel)).toEqual(["BNS 318(4)", "IT Act 66D"]);
    expect(sectionsFor(undefined).length).toBeGreaterThan(0);
  });

  it("is deterministic and finds clusters", () => {
    expect(radarReports()).toHaveLength(74);
    const r = checkHandle("RAHUL.K@YBL");
    expect(r.count).toBe(14);
    expect(r.level).toBe("high");
    expect(checkHandle("9000018234").count).toBe(6);
    expect(checkHandle("nobody@upi").level).toBe("none");
  });
});

describe("describe", () => {
  const draft: Draft = {
    id: "d1",
    category: "money",
    lang: "en",
    story: "Telegram pe job ke liye 18000 bheje",
    facts: { amount: 18000, platform: "Telegram", scamType: "job" },
    confirmed: [],
    skipped: [],
    updatedAt: 0,
  };

  it("lists the facts still missing", () => {
    expect(missingFacts(draft)).toEqual(["app", "when", "handle"]);
    expect(missingFacts({ ...draft, skipped: ["handle"] })).toEqual(["app", "when"]);
  });

  it("builds one read-back line per fact", () => {
    expect(readBackLines(draft, "en").map((l) => l.key)).toEqual(["amount", "platform"]);
  });

  it("spells UPI IDs for read-back", () => {
    expect(spellHandle("rahul.k@ybl", "en")).toBe("r a h u l dot k at ybl");
  });

  it("drafts a complaint with the fixed sections", () => {
    const c = templateComplaint(draft, "en", "412345678901");
    expect(c).toContain("₹18,000");
    expect(c).toContain("412345678901");
    expect(c).toContain("BNS 318(4)");
  });
});

describe("devanagari scam signals", () => {
  it("spots a collect-request trap told in Hindi", () => {
    expect(extractFacts("OLX वाले buyer ने Google Pay पर request भेजी, बोला पैसे मिलेंगे, मैंने PIN डाला").scamType).toBe("upi_collect");
  });
});

import { priorityScore } from "./priority";
import { checkMessage } from "./check";
import { buildLog, verifyLog } from "./evidence";
import { callScript, bankLetter } from "./actions";
import { toAsciiDigits as digits } from "./numbers";
import type { Report } from "./types";

describe("indian scripts and languages", () => {
  it("reads digits in every Indian script", () => {
    expect(digits("১৮০০০ ১৮০০০")).toBe("18000 18000"); // Bengali
    expect(digits("௧௮௦௦௦")).toBe("18000"); // Tamil
    expect(digits("౧౮౦౦౦")).toBe("18000"); // Telugu
    expect(digits("૧૮૦૦૦")).toBe("18000"); // Gujarati
    expect(digits("੧੮੦੦੦")).toBe("18000"); // Gurmukhi
  });
  it("hears yes and no in regional languages", () => {
    expect(parseIntent("ஆமா").kind).toBe("yes");
    expect(parseIntent("అవును").kind).toBe("yes");
    expect(parseIntent("ಇಲ್ಲ").kind).toBe("no");
    expect(parseIntent("না").kind).toBe("no");
  });
});

describe("priority", () => {
  it("puts a fresh, large, clustered report at the top", () => {
    const hot = priorityScore({ facts: { amount: 150000, scamType: "digital_arrest" }, minutesSince: 40, clusterCount: 6, hasUtr: true, hasEvidence: true });
    const cold = priorityScore({ facts: { amount: 500 }, minutesSince: 5000, clusterCount: 0, hasUtr: false, hasEvidence: false });
    expect(hot.level).toBe("critical");
    expect(cold.level).toBe("normal");
    expect(hot.score).toBeGreaterThan(cold.score);
  });
});

describe("scam check", () => {
  it("flags a fake KYC message", () => {
    const r = checkMessage("Dear customer your SBI account will be blocked today. Update KYC immediately at http://sbi-kyc.in and share OTP");
    expect(r.verdict).toBe("likely_scam");
    expect(r.type).toBe("kyc");
    expect(r.flags.map((f) => f.id)).toEqual(expect.arrayContaining(["otp", "urgent", "block", "link"]));
  });
  it("finds a UPI ID in the message", () => {
    expect(checkMessage("Pay registration fee 499 to hrdesk.jobs@ybl to start task").handle).toBe("hrdesk.jobs@ybl");
  });
  it("does not cry wolf on an ordinary message", () => {
    expect(checkMessage("Mummy, I will reach home by 8, keep dinner ready").verdict).toBe("no_pattern");
  });
});

describe("evidence log and action kit", () => {
  const report: Report = {
    id: "x", ref: "BKR-261129-12345", category: "money", lang: "en", story: "Telegram pe job ke liye 18000 bheje",
    facts: { amount: 18000, app: "PhonePe", handle: "rahul.k@ybl", scamType: "job" }, confirmed: ["amount"], skipped: [],
    evidence: { source: "sample", fileName: "r.svg", sha256: "ab".repeat(32), utr: "412345678901" },
    complaint: "Subject: test", updatedAt: 0, submittedAt: 1000, consents: { freeze: true, flag: true }, identityChecked: false,
  };
  it("builds a chain that verifies, and breaks when edited", async () => {
    const log = await buildLog(report, 1000, report.ref);
    expect(log).toHaveLength(6);
    expect(await verifyLog(log)).toBe(-1);
    const tampered = log.map((e, i) => (i === 2 ? { ...e, detail: "Screenshot fingerprint changed" } : e));
    expect(await verifyLog(tampered)).toBe(2);
  });
  it("writes a 1930 script and a bank letter from confirmed facts", () => {
    const s = callScript(report, "en");
    expect(s).toContain("₹18,000");
    expect(s).toContain("4123 4567 8901");
    expect(bankLetter(report, "en").subject).toContain("412345678901");
  });
});

describe("scam check: digital arrest description", () => {
  it("catches secrecy, fear and pay-to-clear", () => {
    const r = checkMessage("A man on video call says he is from CBI, my Aadhaar is linked to a drugs parcel, I must not disconnect or tell anyone, and pay to clear my name.");
    expect(r.flags.map((f) => f.id)).toEqual(expect.arrayContaining(["authority", "secret", "fear", "payToEarn"]));
    expect(r.verdict).toBe("likely_scam");
  });
});

describe("urdu and assamese", () => {
  it("reads Urdu digits and yes/no", () => {
    expect(digits("۱۸۰۰۰")).toBe("18000");
    expect(digits("١٨٠٠٠")).toBe("18000");
    expect(parseIntent("ہاں").kind).toBe("yes");
    expect(parseIntent("نہیں").kind).toBe("no");
  });
  it("hears Assamese yes and no", () => {
    expect(parseIntent("হয়").kind).toBe("yes");
    expect(parseIntent("নহয়").kind).toBe("no");
  });
});

import { latinHandle } from "./translit";

describe("handles spoken in Hindi", () => {
  it("turns Devanagari UPI IDs into Latin", () => {
    expect(findHandle("PhonePe se राहुल . के@ybl ko bheje")).toBe("rahul.k@ybl");
    expect(latinHandle("राहुल.के@वाईबीएल")).toBe("rahul.k@ybl");
    expect(latinHandle("प्रिया.एस@okaxis")).toBe("priya.s@okaxis");
    expect(findHandle("राहुल डॉट के एट द रेट ybl")).toBe("rahul.k@ybl");
  });
  it("still prefers a Latin handle", () => {
    expect(findHandle("rahul.k@ybl ko bheje")).toBe("rahul.k@ybl");
  });
});
