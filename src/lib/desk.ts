import type { Facts, VoiceLang } from "./types";

// The cyber cell's incoming queue. Synthetic cases, generated relative to the
// moment the page opens, sit alongside any report filed on this device.

export interface DeskCase {
  ref: string;
  source: "synthetic" | "device";
  receivedMinAgo: number;
  /** Minutes since the money left, when the citizen gave a time. */
  fraudMinAgo?: number;
  facts: Facts;
  utr?: string;
  evidence: boolean;
  evidenceHash?: string;
  voiceLang: VoiceLang;
  story: string;
  complaint?: string;
  onBehalf?: boolean;
}

export const SYNTHETIC_CASES: DeskCase[] = [
  { ref: "BKR-SYN-40117", source: "synthetic", receivedMinAgo: 6, fraudMinAgo: 38, facts: { amount: 145000, app: "Bank transfer", platform: "Video call", handle: "+91 90000 18234", scamType: "digital_arrest" }, utr: "512398760045", evidence: true, voiceLang: "hi", story: "CBI wala bol raha tha, 3 ghante video call pe rakha, dedh lakh NEFT kiye", onBehalf: true },
  { ref: "BKR-SYN-40112", source: "synthetic", receivedMinAgo: 14, fraudMinAgo: 55, facts: { amount: 18000, app: "PhonePe", platform: "Telegram", handle: "rahul.k@ybl", scamType: "job" }, utr: "412345678901", evidence: true, voiceLang: "hi", story: "Telegram pe job ke liye 18000 PhonePe se bhej diye" },
  { ref: "BKR-SYN-40108", source: "synthetic", receivedMinAgo: 22, fraudMinAgo: 70, facts: { amount: 24500, app: "Google Pay", platform: "Phone call", handle: "kyc.update.desk@paytm", scamType: "kyc" }, utr: "398812004561", evidence: false, voiceLang: "ta", story: "KYC update பண்ணணும்னு call வந்தது, 24500 போச்சு" },
  { ref: "BKR-SYN-40095", source: "synthetic", receivedMinAgo: 41, fraudMinAgo: 190, facts: { amount: 65000, app: "Bank transfer", platform: "WhatsApp", handle: "tradewin.profit@axl", scamType: "investment" }, evidence: true, voiceLang: "en", story: "Trading group showed profits, I invested 65000 and cannot withdraw" },
  { ref: "BKR-SYN-40088", source: "synthetic", receivedMinAgo: 58, fraudMinAgo: 300, facts: { amount: 12500, app: "Google Pay", platform: "OLX", handle: "olxbuyer.pay@okaxis", scamType: "upi_collect" }, utr: "301245889912", evidence: true, voiceLang: "bn", story: "OLX buyer request পাঠাল, PIN দিলাম, 12500 কেটে গেল" },
  { ref: "BKR-SYN-40071", source: "synthetic", receivedMinAgo: 95, fraudMinAgo: 1400, facts: { amount: 9800, app: "Paytm", platform: "Phone call", handle: "refund.helpdesk@ibl", scamType: "customer_care" }, evidence: false, voiceLang: "mr", story: "Refund साठी customer care ला call केला, 9800 गेले" },
  { ref: "BKR-SYN-40052", source: "synthetic", receivedMinAgo: 160, facts: { platform: "Instagram", handle: "@priya.x.official", scamType: "sextortion" }, evidence: true, voiceLang: "hi", story: "Instagram video call record karke dhamki de raha hai" },
  { ref: "BKR-SYN-40033", source: "synthetic", receivedMinAgo: 240, fraudMinAgo: 2900, facts: { amount: 6000, app: "PhonePe", platform: "Website or app", handle: "quickloan.recovery@ybl", scamType: "loan_app" }, evidence: false, voiceLang: "te", story: "Loan app వాళ్ళు contacts కి messages పంపిస్తున్నారు" },
];
