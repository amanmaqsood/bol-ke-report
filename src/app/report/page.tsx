import { Suspense } from "react";
import type { Metadata } from "next";
import { ReportFlow } from "@/components/report-flow";

export const metadata: Metadata = { title: "Report by voice" };

export default function Page() {
  return (
    <Suspense>
      <ReportFlow />
    </Suspense>
  );
}
