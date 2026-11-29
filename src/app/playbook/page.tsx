import type { Metadata } from "next";
import { Playbook } from "@/components/pages";

export const metadata: Metadata = { title: "Scam Playbook" };

export default function Page() {
  return <Playbook />;
}
