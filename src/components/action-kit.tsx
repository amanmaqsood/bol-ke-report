"use client";
import Image from "next/image";
import { useState } from "react";
import { Check, Copy, Download, Link2, Mail, MessageCircle, Phone, ShieldCheck, ShieldX, Volume2 } from "lucide-react";
import { useApp } from "./app-provider";
import { Button, Card, Pill, cn } from "./ui";
import { Reveal } from "./motion";
import { FamilyAlert } from "./family-alert";
import type { useVoice } from "@/hooks/use-voice";
import { bankLetter, callScript, shareText } from "@/lib/actions";
import { verifyLog } from "@/lib/evidence";
import { localizeLines } from "@/lib/localize";
import { formatINR } from "@/lib/numbers";
import { sectionLabel, sectionsFor } from "@/lib/legal";
import { SCAM_LABEL } from "@/lib/scams";
import type { Report } from "@/lib/types";

// What the citizen does next, ready to use: the words for the 1930 call, a
// hold request for their bank, a printable complaint, and the evidence chain.

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        await navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
    >
      {done ? <Check className="size-4 text-held" /> : <Copy className="size-4" />} {label}
    </Button>
  );
}

export function ActionKit({ report, voice }: { report: Report; voice: ReturnType<typeof useVoice> }) {
  const { lang, voiceLang } = useApp();
  const script = callScript(report, lang);
  const letter = bankLetter(report, lang);
  const share = shareText(report);
  const [chain, setChain] = useState<"idle" | "checking" | "ok" | number>("idle");
  const hi = lang === "hi";

  async function hearScript() {
    const lines = callScript(report, voiceLang === "hi" ? "hi" : "en").split("\n");
    void voice.speak(await localizeLines(lines, voiceLang));
  }

  async function verify() {
    if (!report.log) return;
    setChain("checking");
    const bad = await verifyLog(report.log);
    setTimeout(() => setChain(bad === -1 ? "ok" : bad), 600);
  }

  return (
    <section className="mt-10 print:hidden">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-saffron-deep">{hi ? "आपकी एक्शन किट" : "Your action kit"}</p>
            <h2 className="display mt-2 text-[clamp(2rem,4vw,3rem)]">{hi ? "अगले 15 मिनट में यह करें।" : "Do these in the next 15 minutes."}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ink" onClick={() => window.print()}>
              <Download className="size-4" /> {hi ? "शिकायत PDF" : "Complaint PDF"}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(share)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25d366] px-5 font-semibold text-white hover:brightness-95"
            >
              <MessageCircle className="size-4" /> {hi ? "व्हाट्सएप पर भेजें" : "Share on WhatsApp"}
            </a>
          </div>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Reveal>
          <Card className="h-full p-6">
            <div className="flex items-center gap-4">
              <Image src="/art3d/phone.png" alt="" width={72} height={72} className="size-16 object-contain mix-blend-multiply" />
              <div>
                <p className="text-sm font-semibold text-sos">{hi ? "कदम 1" : "Step 1"}</p>
                <h3 className="text-xl font-bold">{hi ? "1930 पर कॉल करें और यह पढ़ें" : "Call 1930 and read this out"}</h3>
              </div>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-paper-2 p-4 font-sans text-[0.97rem] leading-relaxed">{script}</pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href="tel:1930" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sos px-5 font-semibold text-white">
                <Phone className="size-4" /> 1930
              </a>
              <Button variant="ghost" onClick={() => void hearScript()}>
                <Volume2 className="size-4" /> {hi ? "सुनें" : "Hear it"}
              </Button>
              <CopyButton text={script} label={hi ? "कॉपी" : "Copy"} />
            </div>
          </Card>
        </Reveal>

        <Reveal delay={120}>
          <Card className="h-full p-6">
            <div className="flex items-center gap-4">
              <Image src="/art3d/receipt.png" alt="" width={72} height={72} className="size-16 object-contain mix-blend-multiply" />
              <div>
                <p className="text-sm font-semibold text-violet">{hi ? "कदम 2" : "Step 2"}</p>
                <h3 className="text-xl font-bold">{hi ? "अपने बैंक से पैसे रुकवाएं" : "Ask your bank to hold the money"}</h3>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold">{letter.subject}</p>
            <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl bg-paper-2 p-4 font-sans text-[0.93rem] leading-relaxed">{letter.body}</pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`mailto:?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white"
              >
                <Mail className="size-4" /> {hi ? "ईमेल" : "Email"}
              </a>
              <CopyButton text={`${letter.subject}\n\n${letter.body}`} label={hi ? "कॉपी" : "Copy"} />
            </div>
          </Card>
        </Reveal>
      </div>

      <Reveal>
        <FamilyAlert
          className="mt-5"
          title={{ en: "Step 3 · Tell a family member", hi: "कदम 3 · परिवार में किसी को बताइए" }}
          message={{
            en: `I lost ${report.facts.amount !== undefined ? formatINR(report.facts.amount) : "money"} to an online fraud and reported it (ref ${report.ref}). I'm calling 1930. Please call me.`,
            hi: `मेरे ${report.facts.amount !== undefined ? formatINR(report.facts.amount) : "पैसे"} ऑनलाइन धोखे में गए हैं, मैंने शिकायत कर दी है (संदर्भ ${report.ref})। मैं 1930 पर कॉल कर रहा/रही हूँ। कृपया मुझे कॉल करें।`,
          }}
        />
      </Reveal>

      {report.log && (
        <Reveal>
          <Card className="mt-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <Image src="/art3d/shield.png" alt="" width={64} height={64} className="size-14 object-contain mix-blend-multiply" />
                <div>
                  <h3 className="text-xl font-bold">{hi ? "सबूत की कड़ी" : "Evidence chain"}</h3>
                  <p className="text-sm text-muted">
                    {hi
                      ? "हर कदम का हैश पिछले कदम के हैश से जुड़ा है। कुछ भी बदला तो कड़ी टूट जाएगी।"
                      : "Each step's hash includes the one before it. Change anything and the chain breaks."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {chain === "ok" && (
                  <Pill className="bg-held-soft px-3 py-1.5 text-sm text-held"><ShieldCheck className="size-4" /> {hi ? "कड़ी सही है" : "Chain intact"}</Pill>
                )}
                {typeof chain === "number" && (
                  <Pill className="bg-sos-soft px-3 py-1.5 text-sm text-sos"><ShieldX className="size-4" /> {hi ? `कदम ${chain + 1} पर टूटी` : `Broken at step ${chain + 1}`}</Pill>
                )}
                <Button variant="ghost" onClick={() => void verify()} disabled={chain === "checking"}>
                  <ShieldCheck className="size-4" /> {chain === "checking" ? (hi ? "जाँच रहे हैं…" : "Checking…") : hi ? "जाँचें" : "Verify chain"}
                </Button>
              </div>
            </div>
            <ol className="mt-5 grid gap-3 md:grid-cols-3 lg:grid-cols-6">
              {report.log.map((e, i) => (
                <li key={e.hash} className="relative">
                  <div className={cn("h-full rounded-2xl p-3 ring-1 transition-colors", chain === "ok" ? "bg-held-soft ring-[#cdebd8]" : "bg-paper ring-line")}>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">{i + 1} · {e.type}</p>
                    <p className="mt-1 line-clamp-3 text-sm">{e.detail}</p>
                    <p className="mt-2 flex items-center gap-1 font-mono text-[0.7rem] text-saffron-deep">
                      <Link2 className="size-3" /> {e.hash.slice(0, 12)}…
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </Reveal>
      )}
    </section>
  );
}

/** A clean, printable version of the complaint. Only visible when printing. */
export function PrintableComplaint({ report }: { report: Report }) {
  const f = report.facts;
  return (
    <div className="hidden print:block print:p-8">
      <h1 className="text-2xl font-bold">Cyber fraud complaint · {report.ref}</h1>
      <p className="mt-1 text-sm">Prepared with Bol Ke Report (independent prototype) on {new Date(report.submittedAt).toLocaleString("en-IN")}</p>
      <table className="mt-6 w-full text-sm">
        <tbody>
          {[
            ["Type", SCAM_LABEL[f.scamType ?? "other"].en],
            ["Amount", f.amount !== undefined ? formatINR(f.amount) : "—"],
            ["Paid through", f.app ?? "—"],
            ["Started on", f.platform ?? "—"],
            ["Recipient UPI ID / number", f.handle ?? "—"],
            ["UTR", report.evidence?.utr ?? "—"],
            ["Screenshot SHA-256", report.evidence?.sha256 || "—"],
            ["Reference sections", sectionsFor(f.scamType).map(sectionLabel).join(", ")],
          ].map(([k, v]) => (
            <tr key={k} className="border-b">
              <td className="py-2 pr-4 font-semibold">{k}</td>
              <td className="py-2 font-mono">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-6 font-bold">Complaint</h2>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{report.complaint}</p>
      {report.log && (
        <>
          <h2 className="mt-6 font-bold">Evidence chain</h2>
          <ol className="mt-2 text-xs">
            {report.log.map((e, i) => (
              <li key={e.hash} className="font-mono">
                {i + 1}. {e.type} · {new Date(e.at).toLocaleString("en-IN")} · {e.hash}
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="mt-8 text-xs">For an official complaint, call 1930 or file at cybercrime.gov.in. Bank and police steps in this prototype are simulated.</p>
    </div>
  );
}
