import { formatINR } from "./numbers";
import { whenText } from "./describe";
import { SCAM_LABEL } from "./scams";
import type { Lang, Report } from "./types";

// The citizen's action kit: what to say on the 1930 call, and a hold request
// for their bank. Both use only the facts the citizen confirmed.

export function callScript(r: Report, lang: Lang): string {
  const f = r.facts;
  const when = whenText(f.when, lang);
  const utr = r.evidence?.utr;
  if (lang === "hi") {
    return [
      "नमस्ते, मुझे ऑनलाइन वित्तीय धोखाधड़ी की शिकायत करनी है।",
      f.amount !== undefined ? `मेरे ${formatINR(f.amount)}${f.app ? ` ${f.app} से` : ""}${when ? ` ${when}` : ""} गए हैं।` : "",
      f.handle ? `पैसे इस UPI ID या नंबर पर गए: ${f.handle}।` : "",
      utr ? `लेन-देन का UTR नंबर है: ${utr.replace(/(\d{4})(?=\d)/g, "$1 ")}।` : "",
      `यह ${SCAM_LABEL[f.scamType ?? "other"].hi} का मामला है। मेरा बोल के रिपोर्ट संदर्भ नंबर ${r.ref} है।`,
      "कृपया पाने वाले बैंक से पैसे रुकवाने का अनुरोध दर्ज करें और मुझे शिकायत नंबर बताएं।",
    ].filter(Boolean).join("\n");
  }
  return [
    "Namaste. I want to report an online financial fraud.",
    f.amount !== undefined ? `I lost ${formatINR(f.amount)}${f.app ? ` through ${f.app}` : ""}${when ? ` ${when}` : ""}.` : "",
    f.handle ? `The money went to this UPI ID or number: ${f.handle}.` : "",
    utr ? `The transaction UTR is ${utr.replace(/(\d{4})(?=\d)/g, "$1 ")}.` : "",
    `It was a ${SCAM_LABEL[f.scamType ?? "other"].en.toLowerCase()}. My Bol Ke Report reference is ${r.ref}.`,
    "Please raise a request to hold the money at the receiving bank and give me the complaint number.",
  ].filter(Boolean).join("\n");
}

export function bankLetter(r: Report, lang: Lang): { subject: string; body: string } {
  const f = r.facts;
  const when = whenText(f.when, "en") ?? "recently";
  const utr = r.evidence?.utr;
  const subject = `Fraudulent transaction: request to hold funds${utr ? ` (UTR ${utr})` : ""}`;
  const en = [
    "To the Nodal Officer / Fraud Desk,",
    "",
    `I am reporting a fraudulent transaction from my account. ${f.amount !== undefined ? `An amount of ${formatINR(f.amount)} was sent ${when}${f.app ? ` through ${f.app}` : ""}` : `The transaction happened ${when}`}${f.handle ? ` to ${f.handle}` : ""}.`,
    utr ? `Transaction reference (UTR): ${utr}` : "Transaction reference (UTR): [add from your payment app]",
    `Type of fraud: ${SCAM_LABEL[f.scamType ?? "other"].en}`,
    `Complaint reference: ${r.ref}. I am also reporting this on the 1930 helpline and cybercrime.gov.in.`,
    "",
    "Please:",
    "1. Ask the receiving bank to hold or freeze the amount.",
    "2. Block further debits linked to this fraud on my account and cards.",
    "3. Share the bank's complaint reference number with me.",
    "",
    "Account holder name: [your name]",
    "Account number (last 4 digits): [XXXX]",
    "Registered mobile: [your number]",
  ];
  if (lang === "hi") {
    en.push("", "(हिंदी: कृपया पाने वाले बैंक से यह रकम रुकवाएं, मेरे खाते से आगे की कटौती रोकें और मुझे शिकायत नंबर दें।)");
  }
  return { subject, body: en.join("\n") };
}

export function shareText(r: Report): string {
  const f = r.facts;
  return [
    `Cyber fraud report ${r.ref}`,
    f.amount !== undefined ? `Amount: ${formatINR(f.amount)}` : "",
    f.app ? `Paid through: ${f.app}` : "",
    f.handle ? `To: ${f.handle}` : "",
    r.evidence?.utr ? `UTR: ${r.evidence.utr}` : "",
    "Next: call 1930 and file on cybercrime.gov.in",
  ].filter(Boolean).join("\n");
}
