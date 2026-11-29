import { Suspense } from "react";
import type { Metadata } from "next";
import { Track } from "@/components/track";

export const metadata: Metadata = { title: "Track your report" };

export default function Page() {
  return (
    <Suspense>
      <Track />
    </Suspense>
  );
}
