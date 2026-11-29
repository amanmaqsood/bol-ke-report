import type { Metadata } from "next";
import { Reports } from "@/components/pages";

export const metadata: Metadata = { title: "My reports" };

export default function Page() {
  return <Reports />;
}
