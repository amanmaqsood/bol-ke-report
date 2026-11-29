import { toAsciiDigits } from "./numbers";

// Stops the citizen from saying secrets out loud and keeps them out of the
// transcript, the complaint and the AI request.

export type SecretKind = "otp" | "pin" | "cvv" | "password" | "aadhaar" | "card";

const RULES: { kind: SecretKind; re: RegExp }[] = [
  { kind: "otp", re: /(otp|ओटीपी|one\s?time\s?password)\D{0,15}(\d[\d\s]{3,8}\d)/gi },
  { kind: "pin", re: /(\bpin\b|पिन|\bmpin\b|upi\s?pin)\D{0,15}(\d[\d\s]{2,6}\d)/gi },
  { kind: "cvv", re: /(cvv|सीवीवी)\D{0,10}(\d{3,4})/gi },
  { kind: "password", re: /(password|पासवर्ड)\s*(hai|is|:)?\s*(\S{4,})/gi },
  { kind: "aadhaar", re: /(aadhaar|aadhar|adhar|आधार)\D{0,20}(\d{4}\s?\d{4}\s?\d{4})/gi },
  { kind: "card", re: /\b(\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4})\b/g },
];

export interface Redaction {
  text: string;
  found: SecretKind[];
}

/** Replaces secret values with a marker and reports which kinds were found. */
export function redactSecrets(input: string): Redaction {
  let text = toAsciiDigits(input);
  const found: SecretKind[] = [];
  for (const { kind, re } of RULES) {
    text = text.replace(re, (match, ...groups) => {
      found.push(kind);
      const secret = groups.slice(0, -2).filter((g) => typeof g === "string").pop() as string;
      return match.replace(secret, "[hidden]");
    });
  }
  return { text, found: [...new Set(found)] };
}
