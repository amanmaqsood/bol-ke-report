"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AlertOctagon, ArrowRight, CircleHelp, Loader2, MessageSquareWarning, ShieldAlert } from "lucide-react";
import { useApp } from "./app-provider";
import { Button, Card, Pill, cn } from "./ui";
import { LanguagePicker } from "./language-picker";
import { FamilyAlert } from "./family-alert";
import { LiveWave, VoiceRibbons } from "./motion";
import { VoiceOrb } from "./voice-orb";
import { useVoice } from "@/hooks/use-voice";
import { localizeLines } from "@/lib/localize";
import { playFor } from "@/lib/playbook";
import { SCAM_ART, SCAM_LABEL } from "@/lib/scams";
import { formatINR } from "@/lib/numbers";
import { checkMessage, type Flag } from "@/lib/check";
import { checkHandle } from "@/lib/radar";
import type { RadarResult } from "@/lib/radar";
import type { ScamType } from "@/lib/types";

interface Result {
  verdict: "likely_scam" | "suspicious" | "no_pattern";
  type?: ScamType;
  flags: Flag[];
  handle?: string;
  radar: RadarResult | null;
  reasons: string[];
}

const SAMPLES = [
  { en: "SMS: Dear customer, your SBI account will be blocked today. Update KYC immediately at http://sbi-kyc-update.in and share the OTP.", hi: "SMS: प्रिय ग्राहक, आपका SBI खाता आज बंद हो जाएगा। तुरंत http://sbi-kyc-update.in पर KYC अपडेट करें और OTP बताएं।" },
  { en: "A man on video call says he is from CBI, my Aadhaar is linked to a drugs parcel, I must not disconnect or tell anyone, and pay to clear my name.", hi: "वीडियो कॉल पर एक आदमी कहता है वह CBI से है, मेरा आधार ड्रग्स पार्सल से जुड़ा है, कॉल मत काटो, किसी को मत बताओ, नाम साफ़ करने के लिए पैसे दो।" },
  { en: "WhatsApp: Part time job, earn 3000 daily by liking YouTube videos. Pay registration fee 499 to hrdesk.jobs@ybl to start your first task.", hi: "व्हाट्सएप: पार्ट टाइम जॉब, YouTube वीडियो लाइक करके रोज़ 3000 कमाएं। पहला टास्क शुरू करने के लिए 499 रजिस्ट्रेशन फ़ीस hrdesk.jobs@ybl पर भेजें।" },
  { en: "Mummy, I will reach home by 8. Please keep dinner ready.", hi: "मम्मी, मैं 8 बजे तक घर पहुँच जाऊँगा। खाना तैयार रखना।" },
];

export function ScamCheck() {
  const { t, lang, ai, voiceOn, voiceLang } = useApp();
  const voice = useVoice({ lang: voiceLang, ai, voiceOn });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const hi = lang === "hi";

  async function run(input: string) {
    if (!input.trim()) return;
    setBusy(true);
    setRes(null);
    try {
      const r = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: input, lang }) });
      const body = (await r.json().catch(() => null)) as Result | null;
      // If the server is busy, the same rules run in the browser.
      const local = checkMessage(input);
      const j: Result = r.ok && body?.flags ? body : { ...local, radar: local.handle ? checkHandle(local.handle) : null, reasons: [] };
      setRes(j);
      const play = playFor(j.type);
      const verdictLine =
        j.verdict === "likely_scam" ? "This looks like a scam. Do not pay and do not share any code." : j.verdict === "suspicious" ? "Be careful. Some things here are common in scams." : "I don't see a known scam pattern here, but stay careful if anyone rushes you.";
      const lines = [verdictLine, j.type ? `It matches: ${SCAM_LABEL[j.type].en}.` : "", play ? play.truth.en : ""].filter(Boolean);
      const spoken = voiceLang === "hi" ? [hiVerdict(j.verdict), j.type ? `यह ${SCAM_LABEL[j.type].hi} जैसा है।` : "", play ? play.truth.hi : ""].filter(Boolean) : await localizeLines(lines, voiceLang);
      void voice.speak(spoken);
    } finally {
      setBusy(false);
    }
  }

  async function speakIt() {
    if (voice.state === "listening") return voice.stop();
    try {
      const heard = await voice.listen();
      setText(heard.text);
      await run(heard.text);
    } catch {
      /* typing still works */
    }
  }

  const play = res?.type ? playFor(res.type) : undefined;
  const tone = res?.verdict === "likely_scam" ? "red" : res?.verdict === "suspicious" ? "amber" : "calm";

  return (
    <>
      <section className="glow relative overflow-hidden">
        <VoiceRibbons className="opacity-50" />
        <div className="relative mx-auto max-w-4xl px-5 pb-12 pt-12 text-center sm:pt-16">
          <Pill className="bg-violet-soft px-3 py-1 text-sm text-violet"><MessageSquareWarning className="size-4" /> {hi ? "भेजने से पहले पूछिए" : "Before you pay, ask"}</Pill>
          <h1 className="display mt-5 text-[clamp(2.6rem,6.4vw,4.8rem)]">{hi ? "क्या यह स्कैम है?" : "Is this a scam?"}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            {hi
              ? "जो मैसेज आया है उसे पढ़कर सुनाइए, या कॉल के बारे में बताइए। हम बताएंगे कि यह किस तरह का धोखा है और कौन से संकेत ख़तरनाक हैं।"
              : "Read out the message you got, or describe the call. We'll tell you which scam pattern it matches and which parts are red flags."}
          </p>
          <LanguagePicker className="mx-auto mt-6 max-w-2xl" />
          <div className="relative mt-8 grid place-items-center">
            <span className={cn("aura absolute size-36 rounded-full transition-opacity", voice.state === "listening" ? "opacity-70" : "opacity-20")} aria-hidden="true" />
            <VoiceOrb size="md" state={busy ? "processing" : voice.state} level={voice.level} onPress={() => void speakIt()} label={hi ? "बोलिए" : "Speak"} />
            <LiveWave level={voice.level} active={voice.state === "listening"} className="mt-4" />
          </div>
          {voice.interim && <p className="mx-auto mt-3 max-w-xl rounded-2xl rounded-tl-md bg-violet-soft px-4 py-2 text-left">{voice.interim}</p>}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5">
        <Card className="p-5">
          <label htmlFor="msg" className="font-semibold">{hi ? "या मैसेज यहाँ चिपकाएं" : "Or paste the message here"}</label>
          <textarea
            id="msg"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder={hi ? "जैसे: आपका खाता आज बंद हो जाएगा, तुरंत KYC करें…" : "For example: your account will be blocked today, update KYC now…"}
            className="mt-2 w-full rounded-2xl bg-paper p-4 text-[1.02rem] ring-1 ring-line"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => void run(text)} disabled={busy || !text.trim()}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldAlert className="size-4" />} {hi ? "जाँचें" : "Check it"}
            </Button>
            <span className="text-sm text-muted">{hi ? "उदाहरण:" : "Try:"}</span>
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  const v = hi ? s.hi : s.en;
                  setText(v);
                  void run(v);
                }}
                className="rounded-full bg-paper-2 px-3 py-1.5 text-sm font-medium hover:bg-[#ebe7df]"
              >
                {["Fake KYC SMS", "'CBI' video call", "Job task", "Normal message"][i]}
              </button>
            ))}
          </div>
        </Card>

        {res && (
          <div className="rise mt-6 grid items-start gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <Card
              className={cn(
                "overflow-hidden ring-0",
                tone === "red" && "bg-sos text-white",
                tone === "amber" && "bg-saffron-soft ring-1 ring-[#fcd9b6]",
                tone === "calm" && "bg-card ring-1 ring-line",
              )}
              aria-live="polite"
            >
              <div className="p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {tone === "calm" ? <CircleHelp className="size-8 text-muted" /> : <AlertOctagon className="size-8" />}
                    <p className="text-3xl font-extrabold tracking-tight">
                      {res.verdict === "likely_scam" ? (hi ? "यह स्कैम लगता है" : "Looks like a scam") : res.verdict === "suspicious" ? (hi ? "सावधान रहें" : "Be careful") : hi ? "कोई जाना-पहचाना पैटर्न नहीं" : "No known pattern"}
                    </p>
                  </div>
                  {res.type && SCAM_ART[res.type] && (
                    <span className="grid size-20 shrink-0 place-items-center rounded-3xl bg-white/90">
                      <Image src={SCAM_ART[res.type]!} alt="" width={72} height={72} className="size-16 object-contain mix-blend-multiply" />
                    </span>
                  )}
                </div>
                {res.type && <p className="mt-2 text-lg font-semibold opacity-90">{SCAM_LABEL[res.type][lang]}</p>}
                {res.flags.length > 0 && (
                  <ul className="mt-5 space-y-2.5">
                    {res.flags.map((f) => (
                      <li key={f.id} className={cn("flex flex-wrap items-baseline gap-2 rounded-xl px-3 py-2", tone === "red" ? "bg-white/12" : "bg-white")}>
                        <span className="font-semibold">{f.label[lang]}</span>
                        <span className={cn("rounded-md px-1.5 font-mono text-sm", tone === "red" ? "bg-white/20" : "bg-sos-soft text-sos")}>“{f.match}”</span>
                      </li>
                    ))}
                  </ul>
                )}
                {res.reasons.length > 0 && (
                  <ul className="mt-4 space-y-1 text-[0.95rem] opacity-90">
                    {res.reasons.map((r, i) => <li key={i}>• {r}</li>)}
                  </ul>
                )}
                {res.radar && res.radar.count > 0 && (
                  <p className={cn("mt-5 rounded-xl px-3 py-2 font-semibold", tone === "red" ? "bg-white/15" : "bg-sos-soft text-sos")}>
                    {hi ? `${res.handle} पर स्कैम रडार में ${res.radar.count} शिकायतें, ${formatINR(res.radar.total)} गए।` : `${res.handle} has ${res.radar.count} reports on Scam Radar, ${formatINR(res.radar.total)} reported lost.`}
                  </p>
                )}
              </div>
            </Card>

            <div className="space-y-5">
              {play && (
                <Card className="bg-held-soft p-6 ring-[#cdebd8]">
                  <p className="eyebrow text-held">{t("playbook.hour")}</p>
                  <ol className="mt-3 space-y-2.5">
                    {play.firstHour.map((s, i) => (
                      <li key={i} className="flex gap-3"><span className="font-mono font-semibold text-held">{i + 1}</span>{s[lang]}</li>
                    ))}
                  </ol>
                  <p className="mt-4 border-t border-[#cdebd8] pt-3 font-semibold">{play.truth[lang]}</p>
                </Card>
              )}
              {res.verdict !== "no_pattern" && (
                <FamilyAlert
                  title={{ en: "Alert your family now", hi: "अभी परिवार को बताइए" }}
                  message={{
                    en: `I think someone is trying to scam me${res.type ? ` (${SCAM_LABEL[res.type].en.toLowerCase()})` : ""}. Please call me now. Don't let me pay anyone until we talk.`,
                    hi: `मुझे लगता है कोई मेरे साथ धोखा करने की कोशिश कर रहा है${res.type ? ` (${SCAM_LABEL[res.type].hi})` : ""}। कृपया मुझे अभी कॉल करें। बात होने तक मुझे किसी को पैसे मत भेजने देना।`,
                  }}
                />
              )}
              <Card className="p-6">
                <p className="font-semibold">{hi ? "पैसे पहले ही चले गए?" : "Already sent money?"}</p>
                <p className="mt-1 text-sm text-muted">{hi ? "तुरंत 1930 पर कॉल करें और बोलकर रिपोर्ट करें।" : "Call 1930 now, then report it by voice."}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href="tel:1930" className="inline-flex min-h-11 items-center rounded-full bg-sos px-5 font-semibold text-white">1930</a>
                  <Link href="/report?category=money" className="cta-gradient inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 font-semibold text-white">
                    {t("home.speak")} <ArrowRight className="size-4" />
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function hiVerdict(v: Result["verdict"]) {
  return v === "likely_scam" ? "यह स्कैम लगता है। पैसे मत भेजिए और कोई कोड मत बताइए।" : v === "suspicious" ? "सावधान रहें। इसमें कुछ बातें स्कैम जैसी हैं।" : "इसमें कोई जाना-पहचाना स्कैम पैटर्न नहीं दिखा, फिर भी कोई जल्दबाज़ी करवाए तो रुकिए।";
}
