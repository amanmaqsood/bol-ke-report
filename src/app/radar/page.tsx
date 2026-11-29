import { Suspense } from "react";
import type { Metadata } from "next";
import { Radar } from "@/components/radar";

export const metadata: Metadata = { title: "Scam Radar" };

export default function Page() {
  return (
    <Suspense>
      <Radar />
    </Suspense>
  );
}
