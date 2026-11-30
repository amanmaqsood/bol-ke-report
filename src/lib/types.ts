export type Lang = "en" | "hi";

/** Languages the citizen can speak in. The interface itself is English or Hindi. */
export type VoiceLang = "en" | "hi" | "ta" | "te" | "bn" | "mr" | "gu" | "kn" | "ml" | "pa" | "or" | "ur" | "as";

/** What kind of harm the citizen is reporting. */
export type Category = "money" | "other";

export type ScamType =
  | "job"
  | "kyc"
  | "customer_care"
  | "investment"
  | "upi_collect"
  | "digital_arrest"
  | "sextortion"
  | "marketplace"
  | "loan_app"
  | "lottery"
  | "hacking"
  | "fake_profile"
  | "harassment"
  | "other";

export type DayPart = "morning" | "afternoon" | "evening" | "night";

export interface When {
  /** yyyy-mm-dd in the citizen's local calendar. */
  date: string;
  part?: DayPart;
  /** 24h "HH:MM" when the citizen said a clock time. */
  time?: string;
}

export interface Facts {
  amount?: number;
  app?: string;
  platform?: string;
  when?: When;
  /** UPI ID, phone number, account number or profile the money or contact went to. */
  handle?: string;
  scamType?: ScamType;
}

export type FactKey = "amount" | "app" | "platform" | "when" | "handle";

export interface OnBehalf {
  relation: string;
  victimName: string;
  helperName: string;
  consent: boolean;
  consentWords?: string;
}

export interface Evidence {
  source: "upload" | "sample";
  fileName: string;
  /** SHA-256 of the exact file bytes, hex. */
  sha256: string;
  utr?: string;
  amount?: number;
  date?: string;
  payee?: string;
  previewUrl?: string;
}

export interface Draft {
  id: string;
  category: Category;
  lang: Lang;
  story: string;
  facts: Facts;
  confirmed: FactKey[];
  skipped: FactKey[];
  onBehalf?: OnBehalf;
  evidence?: Evidence;
  complaint?: string;
  step?: Step;
  /** Language the citizen spoke in. */
  voiceLang?: VoiceLang;
  /** When key moments happened, for the evidence log. */
  marks?: Partial<Record<LogType, number>>;
  updatedAt: number;
}

export type LogType = "story" | "confirmed" | "evidence" | "drafted" | "consent" | "submitted";

export interface LogEntry {
  type: LogType;
  at: number;
  detail: string;
  prev: string;
  hash: string;
}

export type Step = "story" | "facts" | "proof" | "review";

export interface Report extends Draft {
  ref: string;
  submittedAt: number;
  consents: { freeze: boolean; flag: boolean };
  identityChecked: boolean;
  log?: LogEntry[];
}
