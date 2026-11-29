"use client";
import { Phone } from "lucide-react";
import { useApp } from "./app-provider";

export function SosLane({ compact = false }: { compact?: boolean }) {
  const { t } = useApp();
  return (
    <div className="border-b border-[#f6d4d4] bg-sos-soft">
      <div className={`mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-5 ${compact ? "py-2" : "py-3"}`}>
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-sos/60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-sos" />
        </span>
        <p className="text-sm font-semibold text-[#991b1b]">{t("sos.title")}</p>
        {!compact && <p className="secondary text-sm text-[#991b1b]/80">{t("sos.sub")}</p>}
        <a href="tel:1930" className={`ml-auto min-h-9 ${compact ? "hidden" : "inline-flex"} items-center gap-2 rounded-full bg-sos px-4 text-sm font-bold text-white`}>
          <Phone className="size-4" /> {t("sos.call")}
        </a>
      </div>
    </div>
  );
}
