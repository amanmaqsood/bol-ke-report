import type { Metadata } from "next";
import { ScamCheck } from "@/components/scam-check";

export const metadata: Metadata = { title: "Is this a scam?" };

export default function Page() {
  return <ScamCheck />;
}
