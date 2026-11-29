import { findHandle, findScamType } from "./extract";
import type { ScamType } from "./types";

// "Is this a scam?" Reads a message someone received, or a description of a
// call, and names the red flags it contains. Works without any AI key.

export interface Flag {
  id: string;
  label: { en: string; hi: string };
  match: string;
}

const FLAGS: { id: string; re: RegExp; label: { en: string; hi: string } }[] = [
  { id: "otp", re: /\b(otp|one time password|pin|cvv|password)\b|ओटीपी|पिन/i, label: { en: "Asks for an OTP, PIN or password", hi: "OTP, PIN या पासवर्ड मांगता है" } },
  { id: "urgent", re: /\b(urgent|immediately|turant|abhi|within \d+ (hours?|minutes?)|today itself|last (date|chance|warning)|24 ?hrs?)\b|तुरंत|अभी/i, label: { en: "Rushes you to act now", hi: "तुरंत कुछ करने का दबाव" } },
  { id: "block", re: /\b(block(ed)?|suspend(ed)?|deactivat\w*|band ho|freeze|closed)\b|बंद हो/i, label: { en: "Threatens to block your account or SIM", hi: "खाता या सिम बंद करने की धमकी" } },
  { id: "authority", re: /\b(cbi|police|customs|ed officer|narcotics|court|arrest|warrant|trai|rbi officer)\b|पुलिस|गिरफ़्तार|गिरफ्तार/i, label: { en: "Claims to be police, CBI or another authority", hi: "खुद को पुलिस, CBI या अधिकारी बताता है" } },
  { id: "fear", re: /\b(drugs?|narcotics|money laundering|illegal parcel|aadhaar (is )?(linked|misused)|case (registered|filed) against you)\b|ड्रग्स/i, label: { en: "Uses a frightening story about drugs, parcels or a case against you", hi: "ड्रग्स, पार्सल या केस का डर दिखाता है" } },
  { id: "payToEarn", re: /\b(deposit|registration fee|processing fee|security amount|advance|task|prepaid task|invest \d+|clear (my|your) name|verification (fee|amount)|pay (a )?fine)\b/i, label: { en: "Asks you to pay before you can earn or receive", hi: "कमाने या पाने से पहले पैसे मांगता है" } },
  { id: "prize", re: /\b(won|winner|lottery|lucky draw|prize|kbc|cashback of|gift)\b|इनाम|लॉटरी/i, label: { en: "Offers a prize or lottery you did not enter", hi: "बिना हिस्सा लिए इनाम या लॉटरी" } },
  { id: "link", re: /(https?:\/\/|www\.|bit\.ly|tinyurl|\.apk\b|click (here|the link)|link par click)/i, label: { en: "Contains a link or app to install", hi: "लिंक या ऐप इंस्टॉल करने को कहता है" } },
  { id: "remote", re: /\b(anydesk|teamviewer|quicksupport|screen ?share|rustdesk)\b/i, label: { en: "Asks you to install a screen-sharing app", hi: "स्क्रीन शेयर करने वाला ऐप मांगता है" } },
  { id: "receive", re: /(scan (the )?qr|collect request|request (bheji|sent)|to receive (money|payment)|paise milenge)/i, label: { en: "Asks you to scan a QR or accept a request to receive money", hi: "पैसे पाने के लिए QR स्कैन या रिक्वेस्ट मंज़ूर करने को कहता है" } },
  { id: "secret", re: /(don'?t tell|do not tell|not (to )?tell anyone|tell no one|keep (this )?secret|kisi ko mat|stay on (the )?call|(do|must) not disconnect|not disconnect|call mat kaat)|किसी को मत|कॉल मत काट/i, label: { en: "Tells you to keep it secret or stay on the call", hi: "किसी को न बताने या कॉल पर रहने को कहता है" } },
];

export type Verdict = "likely_scam" | "suspicious" | "no_pattern";

export interface CheckResult {
  verdict: Verdict;
  type?: ScamType;
  flags: Flag[];
  handle?: string;
}

export function checkMessage(text: string): CheckResult {
  const flags: Flag[] = [];
  for (const f of FLAGS) {
    const m = text.match(f.re);
    if (m) flags.push({ id: f.id, label: f.label, match: m[0] });
  }
  const type = findScamType(text);
  const strong = flags.some((f) => ["otp", "authority", "remote", "receive", "payToEarn"].includes(f.id));
  const verdict: Verdict = (type && flags.length >= 1) || flags.length >= 3 || (strong && flags.length >= 2) ? "likely_scam" : type || flags.length ? "suspicious" : "no_pattern";
  return { verdict, type, flags, handle: findHandle(text) };
}
