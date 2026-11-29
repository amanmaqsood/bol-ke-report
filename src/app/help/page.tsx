import type { Metadata } from "next";
import { Help } from "@/components/pages";

export const metadata: Metadata = { title: "Get help" };

export default function Page() {
  return <Help />;
}
