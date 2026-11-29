import type { Metadata } from "next";
import { WhatsReal } from "@/components/pages";

export const metadata: Metadata = { title: "What is real" };

export default function Page() {
  return <WhatsReal />;
}
