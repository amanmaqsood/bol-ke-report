import type { Metadata } from "next";
import { Desk } from "@/components/desk";

export const metadata: Metadata = { title: "Cyber Cell Desk" };

export default function Page() {
  return <Desk />;
}
