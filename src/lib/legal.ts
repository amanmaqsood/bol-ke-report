import type { ScamType } from "./types";

// A fixed table, chosen by code and never by a model. It is a reference for
// the citizen; the police decide the final sections when they register a case.

export interface Section {
  code: string;
  law: "BNS 2023" | "IT Act 2000";
  title: { en: string; hi: string };
}

const S = {
  cheating: { code: "318(4)", law: "BNS 2023", title: { en: "Cheating and dishonestly making someone hand over money", hi: "धोखाधड़ी करके पैसे या संपत्ति हासिल करना" } },
  personation: { code: "319(2)", law: "BNS 2023", title: { en: "Cheating by pretending to be someone else", hi: "किसी और का रूप धरकर धोखाधड़ी" } },
  extortion: { code: "308(2)", law: "BNS 2023", title: { en: "Extortion: getting money through threats", hi: "डरा-धमकाकर पैसे वसूलना" } },
  intimidation: { code: "351(2)", law: "BNS 2023", title: { en: "Criminal intimidation", hi: "आपराधिक धमकी" } },
  stalking: { code: "78", law: "BNS 2023", title: { en: "Stalking, including online monitoring", hi: "पीछा करना, ऑनलाइन निगरानी सहित" } },
  computer: { code: "66", law: "IT Act 2000", title: { en: "Unauthorised access to a computer or account", hi: "कंप्यूटर या अकाउंट में बिना अनुमति घुसना" } },
  identity: { code: "66C", law: "IT Act 2000", title: { en: "Identity theft: using someone's password or identity", hi: "पहचान की चोरी: किसी का पासवर्ड या पहचान इस्तेमाल करना" } },
  cheatingOnline: { code: "66D", law: "IT Act 2000", title: { en: "Cheating by personation using a phone or computer", hi: "फ़ोन या कंप्यूटर से रूप बदलकर धोखाधड़ी" } },
  privacy: { code: "66E", law: "IT Act 2000", title: { en: "Violation of privacy through private images", hi: "निजी तस्वीरों से निजता का उल्लंघन" } },
  obscene: { code: "67", law: "IT Act 2000", title: { en: "Publishing or sending obscene material online", hi: "अश्लील सामग्री ऑनलाइन भेजना या फैलाना" } },
} satisfies Record<string, Section>;

const TABLE: Record<ScamType, Section[]> = {
  job: [S.cheating, S.cheatingOnline],
  kyc: [S.personation, S.cheatingOnline, S.identity],
  customer_care: [S.personation, S.cheatingOnline],
  investment: [S.cheating, S.cheatingOnline],
  upi_collect: [S.cheating, S.cheatingOnline],
  digital_arrest: [S.extortion, S.personation, S.cheatingOnline],
  sextortion: [S.extortion, S.privacy, S.obscene],
  marketplace: [S.cheating, S.cheatingOnline],
  loan_app: [S.extortion, S.intimidation, S.cheatingOnline],
  lottery: [S.cheating, S.cheatingOnline],
  hacking: [S.computer, S.identity],
  fake_profile: [S.identity, S.cheatingOnline],
  harassment: [S.intimidation, S.stalking],
  other: [S.cheating, S.cheatingOnline],
};

export function sectionsFor(type: ScamType | undefined): Section[] {
  return TABLE[type ?? "other"];
}

export function sectionLabel(s: Section) {
  return s.law === "BNS 2023" ? `BNS ${s.code}` : `IT Act ${s.code}`;
}
