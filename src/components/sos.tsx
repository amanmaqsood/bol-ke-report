"use client";
import { Phone } from "lucide-react";
import { useApp } from "./app-provider";

export function SosLane({ compact = false }: { compact?: boolean }) {
  const { t } = useApp();
  return (
    <div className="bg-sos text-white">
      <div className={`mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 ${compact ? "py-2" : "py-3"}`}>
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/70" />
          <span className="relative inline-flex size-2.5 rounded-full bg-white" />
        </span>
        <p className="font-semibold">{t("sos.title")}</p>
        {!compact && <p className="secondary text-white/85">{t("sos.sub")}</p>}
        <a href="tel:1930" className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 font-bold text-sos">
          <Phone className="size-4" /> {t("sos.call")}
        </a>
      </div>
    </div>
  );
}
