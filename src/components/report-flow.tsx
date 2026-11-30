"use client";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpDown, BadgeCheck, Check, Clock, Coins, FileImage, Fingerprint, Keyboard, Landmark, MessageCircle, ScanLine,
  Loader2, Pencil, RotateCcw, ShieldCheck, Upload, UsersRound,
} from "lucide-react";
import { useApp } from "./app-provider";
import { SosLane } from "./sos";
import { SpeakingBars, VoiceOrb } from "./voice-orb";
import { LiveWave, VoiceRibbons } from "./motion";
import { LanguagePicker } from "./language-picker";
import { MicCheck } from "./mic-check";
import { Button, Card, IconTile, Pill, cn } from "./ui";
import { useVoice, type VoiceError } from "@/hooks/use-voice";
import { SPOKEN } from "@/lib/i18n";
import { newDraft, store } from "@/lib/store";
import { QUICK_STARTS, SCAM_LABEL } from "@/lib/scams";
import { FACT_LABEL, QUESTIONS, factValue, missingFacts, newRef, readBackLines, requiredFacts, spellHandle, spokenRupees, templateComplaint } from "@/lib/describe";
import { detectOnBehalf, parseIntent } from "@/lib/intents";
import { extractFacts, guessCategory, mergeFacts } from "@/lib/extract";
import { sectionLabel, sectionsFor } from "@/lib/legal";
import { playFor } from "@/lib/playbook";
import { formatINR, toAsciiDigits } from "@/lib/numbers";
import { localizeLines } from "@/lib/localize";
import { buildLog } from "@/lib/evidence";
import { checkHandle } from "@/lib/radar";
import type { Draft, Evidence, FactKey, Facts, LogType, Report, Step, VoiceLang } from "@/lib/types";

/** Spoken lines follow the language the citizen speaks: Hindi lines for Hindi, English as the source for every other language. */
const spokenLang = (vl: VoiceLang) => (vl === "hi" ? "hi" : "en");
const spoken = (v: { en: string; hi: string }, vl: VoiceLang) => v[spokenLang(vl)];

function mark(d: Draft, type: LogType): Partial<Draft> {
  return { marks: { ...(d.marks ?? {}), [type]: d.marks?.[type] ?? Date.now() } };
}

const STEPS: Step[] = ["story", "facts", "proof", "review"];

const FACT_ICON = {
  amount: [Coins, "saffron"],
  app: [ArrowUpDown, "violet"],
  platform: [MessageCircle, "sky"],
  when: [Clock, "saffron"],
  handle: [ScanLine, "green"],
} as const;

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function sha256(buf: ArrayBuffer) {
  const h = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function ReportFlow() {
  const app = useApp();
  const { t, lang, pick, ai } = app;
  const router = useRouter();
  const params = useSearchParams();
  const voice = useVoice({ lang: app.voiceLang, ai, voiceOn: app.voiceOn });
  const vl = app.voiceLang;
  const sl = spokenLang(vl);

  const [draft, setDraftState] = useState<Draft | null>(null);
  const draftRef = useRef<Draft | null>(null);
  const [highlight, setHighlight] = useState<FactKey | null>(null);
  const [asking, setAskingState] = useState<FactKey | null>(null);
  const askingRef = useRef<FactKey | null>(null);
  const setAsking = (k: FactKey | null) => {
    askingRef.current = k;
    setAskingState(k);
  };
  const [notice, setNotice] = useState<{ tone: "warn" | "info"; text: string } | null>(null);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<FactKey | null>(null);
  const [editValue, setEditValue] = useState("");
  const failures = useRef(0);
  const greeted = useRef(false);
  const flowToken = useRef(0);

  const setDraft = useCallback((d: Draft) => {
    draftRef.current = d;
    setDraftState(d);
    store.saveDraft(d);
  }, []);
  const update = useCallback((patch: Partial<Draft>) => {
    const cur = draftRef.current;
    if (cur) setDraft({ ...cur, ...patch });
  }, [setDraft]);

  // ---------- start: sample, category, or resume ----------
  useEffect(() => {
    const sample = QUICK_STARTS.find((s) => s.id === params.get("sample"));
    const category = params.get("category") === "other" ? "other" : params.get("category") === "money" ? "money" : null;
    if (sample) {
      const d = newDraft(sample.category, lang);
      d.story = pick(sample.story);
      setDraft(d);
      void readStory(d.story, d, true);
      return;
    }
    if (category) {
      const d = newDraft(category, lang);
      if (params.get("behalf") === "1") d.onBehalf = { relation: "", victimName: "", helperName: "", consent: false };
      d.step = "story";
      setDraft(d);
      return;
    }
    const saved = store.getDraft();
    setDraft(saved ?? { ...newDraft("money", lang), step: "story" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const step: Step = draft?.step ?? "story";
  const goStep = (s: Step) => {
    flowToken.current++;
    voice.hush();
    setAsking(null);
    setNotice(null);
    update({ step: s });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------- voice helpers ----------
  const sp = useCallback((v: { en: string; hi: string }) => spoken(v, vl), [vl]);
  const say = useCallback(async (lines: string | string[], onLine?: (i: number) => void) => {
    const list = Array.isArray(lines) ? lines : [lines];
    await voice.speak(await localizeLines(list, vl), onLine);
  }, [voice, vl]);

  const handleVoiceError = useCallback(async (e: unknown) => {
    const err = (typeof e === "string" ? e : "failed") as VoiceError;
    if (err === "denied" || err === "unsupported") {
      setTyping(true);
      setNotice({ tone: "warn", text: t(err === "denied" ? "err.denied" : "err.unsupported") });
      return;
    }
    failures.current++;
    if (failures.current >= 2) {
      setTyping(true);
      setTyped((v) => v || voice.interim);
      setNotice({ tone: "warn", text: t("err.twice") });
      return;
    }
    setNotice({ tone: "warn", text: t(err === "noisy" ? "err.noisy" : "err.quiet") });
    await say(sp(SPOKEN.quiet));
  }, [say, sp, t, voice.interim]);

  const warnSecrets = useCallback(async (found: string[]) => {
    if (!found.length) return;
    setNotice({ tone: "warn", text: t("err.secret") });
    await say(sp(SPOKEN.secret));
  }, [say, sp, t]);

  // ---------- story ----------
  async function readStory(text: string, base?: Draft, fromSample = false) {
    const d = base ?? draftRef.current;
    if (!d || !text.trim()) return;
    setBusy(true);
    let facts: Facts;
    let story = text;
    try {
      const r = await fetch("/api/extract", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, today: todayIso() }) });
      const j = (await r.json().catch(() => ({}))) as { facts?: Facts; secrets?: string[]; text?: string };
      // A failed or rate-limited request falls back to the built-in rules.
      facts = r.ok && j.facts ? j.facts : extractFacts(text);
      story = r.ok && j.text ? j.text : text;
      await warnSecrets(j.secrets ?? []);
    } catch {
      facts = extractFacts(text);
    }
    setBusy(false);
    const relation = detectOnBehalf(text);
    const category = fromSample ? d.category : d.category === "other" ? "other" : guessCategory(text, facts.scamType);
    const next: Draft = {
      ...d,
      story: d.story && !fromSample && d.step !== "story" ? `${d.story} ${story}` : story,
      facts: mergeFacts(d.facts, facts),
      category,
      lang,
      onBehalf: relation ? { relation, victimName: d.onBehalf?.victimName ?? "", helperName: d.onBehalf?.helperName ?? "", consent: false } : d.onBehalf,
      step: "facts",
      voiceLang: vl,
      marks: { ...(d.marks ?? {}), story: d.marks?.story ?? Date.now() },
    };
    setDraft(next);
    failures.current = 0;
    setTyping(false);
    setTyped("");
    setNotice(null);
    void readBack(next);
  }

  async function pressStoryOrb() {
    if (voice.state === "listening") return voice.stop();
    setNotice(null);
    try {
      if (!greeted.current) {
        greeted.current = true;
        await say(sp(SPOKEN.greet));
      }
      const heard = await voice.listen();
      await warnSecrets(heard.secrets);
      await readStory(heard.text);
    } catch (e) {
      await handleVoiceError(e);
    }
  }

  // ---------- facts: read back, listen, correct ----------
  async function readBack(d: Draft, onlyKeys?: FactKey[]) {
    const token = ++flowToken.current;
    const lines = readBackLines(d, sl).filter((l) => !onlyKeys || onlyKeys.includes(l.key));
    if (lines.length) {
      await say([...lines.map((l) => l.line), sp(SPOKEN.confirm)], (i) => setHighlight(i >= 0 && i < lines.length ? lines[i].key : null));
    }
    setHighlight(null);
    if (token !== flowToken.current) return;
    if (d.facts.amount !== undefined && d.facts.amount >= 10000 && (!onlyKeys || onlyKeys.includes("amount"))) {
      setHighlight("amount");
      await say(`${sp(SPOKEN.bigAmount)} ${spokenRupees(d.facts.amount, sl)}.`);
      setHighlight(null);
    }
    if (token !== flowToken.current) return;
    if (!lines.length) return askNext(d);
    await listenForAnswer("confirm");
  }

  async function listenForAnswer(context: "confirm" | "ask") {
    const token = flowToken.current;
    try {
      const heard = await voice.listen();
      if (token !== flowToken.current) return;
      await warnSecrets(heard.secrets);
      await handleAnswer(heard.text, context);
    } catch (e) {
      if (token === flowToken.current) await handleVoiceError(e);
    }
  }

  async function handleAnswer(text: string, context: "confirm" | "ask") {
    const d = draftRef.current;
    if (!d) return;
    const intent = parseIntent(text, context);
    if (intent.kind === "repeat") return readBack(d);
    const asking = askingRef.current;
    if (intent.kind === "skip" && asking) {
      const next = { ...d, skipped: [...new Set([...d.skipped, asking])] };
      setDraft(next);
      return askNext(next);
    }
    if (intent.kind === "correction") {
      const changed = (Object.keys(intent.facts) as (keyof Facts)[]).filter((k) => k !== "scamType" && intent.facts[k] !== undefined) as FactKey[];
      const next = { ...d, facts: mergeFacts(d.facts, intent.facts), confirmed: d.confirmed.filter((k) => !changed.includes(k)) };
      setDraft(next);
      await say(sp(SPOKEN.updated));
      if (context === "ask" && asking && changed.includes(asking)) {
        const n2 = { ...next, confirmed: [...new Set([...next.confirmed, asking])] };
        setDraft(n2);
        return askNext(n2);
      }
      return readBack(next, changed.length ? changed : undefined);
    }
    if (intent.kind === "yes") {
      const present = requiredFacts(d.category).filter((k) => factValue(k, d.facts, lang) !== undefined);
      const next = { ...d, confirmed: [...new Set([...d.confirmed, ...present])] };
      setDraft(next);
      return askNext(next);
    }
    if (intent.kind === "no") {
      await say(sl === "hi" ? "कौन सी बात गलत है? सही बात बोलिए।" : "Which detail is wrong? Say the correct one.");
      return listenForAnswer("confirm");
    }
    await say(sp(SPOKEN.unclear));
    failures.current++;
    if (failures.current < 3) return listenForAnswer(context);
  }

  async function askNext(d: Draft) {
    const missing = missingFacts(d);
    if (!missing.length) {
      setAsking(null);
      update(mark(d, "confirmed"));
      goStep("proof");
      if (d.category === "money") void say(sp(SPOKEN.proof));
      return;
    }
    const key = missing[0];
    setAsking(key);
    setHighlight(key);
    await say(sp(QUESTIONS[key]));
    setHighlight(null);
    await listenForAnswer("ask");
  }

  function confirmAllByTap() {
    const d = draftRef.current;
    if (!d) return;
    flowToken.current++;
    voice.hush();
    const present = requiredFacts(d.category).filter((k) => factValue(k, d.facts, lang) !== undefined);
    const next = { ...d, confirmed: [...new Set([...d.confirmed, ...present])] };
    setDraft(next);
    void askNext(next);
  }

  function saveEdit(key: FactKey) {
    const d = draftRef.current;
    if (!d) return;
    let facts: Facts = { ...d.facts };
    const v = editValue.trim();
    if (key === "amount") {
      const n = extractFacts(v).amount ?? parseFloat(toAsciiDigits(v).replace(/[^\d.]/g, ""));
      facts.amount = Number.isFinite(n) && n > 0 ? n : undefined;
    } else if (key === "when") {
      facts = mergeFacts(facts, { when: extractFacts(v).when });
    } else if (key === "handle") {
      facts.handle = extractFacts(v).handle ?? (v || undefined);
    } else {
      facts[key] = v || undefined;
    }
    setDraft({ ...d, facts, confirmed: [...new Set([...d.confirmed, key])], skipped: d.skipped.filter((k) => k !== key) });
    setEditing(null);
  }

  // ---------- render ----------
  if (!draft) {
    return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="size-8 animate-spin text-muted" /></div>;
  }

  return (
    <>
      <SosLane compact />
      <div className="mx-auto max-w-4xl px-4 pt-8">
        <Stepper step={step} t={t} onBack={step !== "story" ? () => goStep(STEPS[STEPS.indexOf(step) - 1]) : undefined} />

        {notice && (
          <div role="status" className={cn("rise mt-6 flex items-start gap-3 rounded-2xl px-4 py-3 ring-1", notice.tone === "warn" ? "bg-[#fff4e8] ring-saffron/40 text-ink" : "bg-paper-2 ring-line")}>
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-saffron-deep" />
            <p>{notice.text}</p>
          </div>
        )}

        {step === "story" && (
          <section className="rise mt-6">
            <Card className="overflow-hidden">
              <div className="glow relative overflow-hidden px-6 pb-10 pt-10 text-center sm:px-10">
                <VoiceRibbons className="opacity-60" />
                <h1 className="display relative text-[clamp(2rem,5vw,3.2rem)]">{t(draft.category === "other" ? "story.title.other" : "story.title")}</h1>
                <p className="relative mx-auto mt-3 max-w-xl text-muted">{t("story.sub")}</p>
                <LanguagePicker className="relative mx-auto mt-6 max-w-2xl" />
                <div className="relative mt-10 grid place-items-center">
                  <span className={cn("aura absolute size-44 rounded-full transition-opacity duration-500", voice.state === "listening" ? "opacity-70" : "opacity-25")} aria-hidden="true" />
                  <VoiceOrb
                    state={busy ? "processing" : voice.state}
                    level={voice.level}
                    elapsed={voice.elapsed}
                    max={voice.maxSeconds}
                    onPress={pressStoryOrb}
                    label={voice.state === "listening" ? t("story.listening") : t("story.tap")}
                  />
                  <LiveWave level={voice.level} active={voice.state === "listening"} className="mt-6" />
                  <p className="mt-2 text-lg font-semibold" aria-live="polite">
                    {busy || voice.state === "processing" ? t("story.working") : voice.state === "listening" ? t("story.listening") : voice.state === "speaking" ? <SpeakingBars active /> : t("story.tap")}
                  </p>
                </div>
                {voice.interim && (
                  <p dir="auto" className="mx-auto mt-5 max-w-xl rounded-2xl rounded-tl-md bg-violet-soft px-5 py-3 text-start text-ink">{voice.interim}</p>
                )}
                <MicCheck className="relative mt-6" />
                <p className="secondary mt-6 text-xs text-muted">{t("story.limit")} {t("story.privacy")}</p>
              </div>
              <div className="space-y-4 p-6 sm:p-8">
                {!typing ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="ghost" onClick={() => setTyping(true)}>
                      <Keyboard className="size-4" /> {t("story.type")}
                    </Button>
                    {QUICK_STARTS.filter((q) => q.category === draft.category).slice(0, 2).map((q) => (
                      <Button key={q.id} variant="quiet" onClick={() => { setTyped(pick(q.story)); setTyping(true); }}>
                        {t("story.example")}: {pick(q.label)}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void readStory(typed);
                    }}
                    className="space-y-3"
                  >
                    <label htmlFor="story" className="font-semibold">{t("story.type")}</label>
                    <textarea
                      id="story"
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      rows={4}
                      placeholder={t("story.ph")}
                      className="w-full rounded-2xl bg-paper p-4 text-lg ring-1 ring-line"
                      autoFocus
                    />
                    <Button type="submit" variant="ink" size="lg" disabled={!typed.trim() || busy}>
                      {busy ? <Loader2 className="size-5 animate-spin" /> : null} {t("story.continue")} <ArrowRight className="size-5" />
                    </Button>
                  </form>
                )}
                <label className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
                  <input
                    type="checkbox"
                    className="size-5 accent-[var(--color-ink)]"
                    checked={Boolean(draft.onBehalf)}
                    onChange={(e) => update({ onBehalf: e.target.checked ? { relation: "", victimName: "", helperName: "", consent: false } : undefined })}
                  />
                  <UsersRound className="size-5 text-saffron-deep" />
                  <span className="font-medium">{t("story.forSomeone")}</span>
                </label>
              </div>
            </Card>
          </section>
        )}

        {step === "facts" && (
          <FactsStep
            draft={draft}
            t={t}
            lang={lang}
            highlight={highlight}
            asking={asking}
            voiceState={busy ? "processing" : voice.state}
            level={voice.level}
            interim={voice.interim}
            editing={editing}
            editValue={editValue}
            onEdit={(k) => { flowToken.current++; voice.hush(); setEditing(k); setEditValue(k === "amount" ? String(draft.facts.amount ?? "") : factValue(k, draft.facts, lang) ?? ""); }}
            onEditValue={setEditValue}
            onSaveEdit={saveEdit}
            onCancelEdit={() => setEditing(null)}
            onOrb={() => (voice.state === "listening" ? voice.stop() : void listenForAnswer(asking ? "ask" : "confirm"))}
            onReadAgain={() => void readBack(draft)}
            onYes={confirmAllByTap}
            onSkip={() => { if (asking) void handleAnswer("pata nahi", "ask"); }}
            onTypedAnswer={(v) => void handleAnswer(v, asking ? "ask" : "confirm")}
          />
        )}

        {step === "proof" && <ProofStep draft={draft} update={update} onNext={() => goStep("review")} voice={voice} />}

        {step === "review" && (
          <ReviewStep
            draft={draft}
            update={update}
            voice={voice}
            onSubmitted={(ref) => router.push(`/track?ref=${encodeURIComponent(ref)}&new=1`)}
          />
        )}
      </div>
    </>
  );
}

function Stepper({ step, t, onBack }: { step: Step; t: ReturnType<typeof useApp>["t"]; onBack?: () => void }) {
  const idx = STEPS.indexOf(step);
  const keys = ["step.story", "step.facts", "step.proof", "step.review"] as const;
  return (
    <div className="flex items-center gap-3">
      {onBack ? (
        <button onClick={onBack} className="grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-line hover:bg-paper-2" aria-label={t("back")}>
          <ArrowLeft className="size-5" />
        </button>
      ) : (
        <span className="size-10 shrink-0" />
      )}
      <ol className="grid flex-1 grid-cols-4 gap-2" aria-label="Progress">
        {keys.map((k, i) => (
          <li key={k} aria-current={i === idx ? "step" : undefined}>
            <div className={cn("h-1.5 rounded-full", i < idx ? "bg-mint" : i === idx ? "bg-saffron" : "bg-line")} />
            <p className={cn("mt-1.5 text-xs font-semibold sm:text-sm", i === idx ? "text-ink" : "text-muted")}>
              {i + 1}. {t(k)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function sinceText(d: Draft, lang: "en" | "hi") {
  const w = d.facts.when;
  if (!w?.time) return null;
  const [y, m, day] = w.date.split("-").map(Number);
  const [h, min] = w.time.split(":").map(Number);
  const ms = Date.now() - new Date(y, m - 1, day, h, min).getTime();
  if (ms < 0 || ms > 72 * 3600 * 1000) return null;
  const hours = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  return lang === "hi" ? `${hours} घंटे ${mins} मिनट` : `${hours} h ${mins} min`;
}

function FactsStep(p: {
  draft: Draft;
  t: ReturnType<typeof useApp>["t"];
  lang: "en" | "hi";
  highlight: FactKey | null;
  asking: FactKey | null;
  voiceState: ReturnType<typeof useVoice>["state"];
  level: number;
  interim: string;
  editing: FactKey | null;
  editValue: string;
  onEdit: (k: FactKey) => void;
  onEditValue: (v: string) => void;
  onSaveEdit: (k: FactKey) => void;
  onCancelEdit: () => void;
  onOrb: () => void;
  onReadAgain: () => void;
  onYes: () => void;
  onSkip: () => void;
  onTypedAnswer: (v: string) => void;
}) {
  const { draft, t, lang } = p;
  const [answer, setAnswer] = useState("");
  const keys = requiredFacts(draft.category);
  const since = draft.category === "money" ? sinceText(draft, lang) : null;
  const type = draft.facts.scamType;
  return (
    <section className="rise mt-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[clamp(2rem,5vw,3rem)]">{t("facts.title")}</h1>
          <p className="mt-2 max-w-xl text-muted">{t("facts.sub")}</p>
        </div>
        {type && (
          <Pill className="bg-violet-soft px-3 py-1 text-sm text-violet">
            {t("facts.type")}: {SCAM_LABEL[type][lang]}
          </Pill>
        )}
      </div>

      {since && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-saffron-soft px-5 py-4 ring-1 ring-[#fcd9b6]">
          <span className="eyebrow text-saffron-deep">{t("facts.golden")}</span>
          <span className="font-mono text-2xl font-semibold">{since}</span>
          <span className="secondary text-sm text-muted">{t("facts.golden.sub")}</span>
        </div>
      )}

      {p.asking && (
        <Card className="rise flex flex-col items-center gap-5 p-6 text-center ring-2 ring-saffron sm:flex-row sm:text-left">
          <VoiceOrb size="md" state={p.voiceState} level={p.level} onPress={p.onOrb} label={t("ask.say")} />
          <div className="flex-1">
            <p className="eyebrow text-saffron-deep">{t(`step.facts`)}</p>
            <h2 className="mt-1 text-2xl font-bold">{QUESTIONS[p.asking][lang]}</h2>
            {p.interim && <p className="mt-2 text-muted">{p.interim}</p>}
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (answer.trim()) p.onTypedAnswer(answer);
                setAnswer("");
              }}
            >
              <input value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label={QUESTIONS[p.asking][lang]} className="min-h-11 flex-1 rounded-full bg-paper px-4 ring-1 ring-line" />
              <Button type="submit" variant="ink">{t("facts.save")}</Button>
              <Button type="button" variant="ghost" onClick={p.onSkip}>{t("ask.skip")}</Button>
            </form>
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {keys.map((k) => {
          const v = factValue(k, draft.facts, lang);
          const lit = p.highlight === k;
          const ok = draft.confirmed.includes(k);
          return (
            <Card
              key={k}
              className={cn(
                "relative p-5 transition-all duration-300",
                lit && "ring-2 ring-saffron shadow-[var(--shadow-lift)] -translate-y-0.5",
                k === "handle" && "sm:col-span-2",
              )}
            >
              <div className="flex items-center gap-3">
                {(() => {
                  const [Icon, tone] = FACT_ICON[k];
                  return <IconTile tone={tone} className="size-10 rounded-xl"><Icon className="size-5" /></IconTile>;
                })()}
                <p className="flex-1 text-sm font-medium text-muted">{FACT_LABEL[k][lang]}</p>
                <div className="flex items-center gap-2">
                  {lit && <SpeakingBars active />}
                  {ok && <span className="grid size-6 place-items-center rounded-full bg-held text-white"><Check className="size-3.5" aria-label="confirmed" /></span>}
                </div>
              </div>
              {p.editing === k ? (
                <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); p.onSaveEdit(k); }}>
                  <input autoFocus value={p.editValue} onChange={(e) => p.onEditValue(e.target.value)} aria-label={FACT_LABEL[k][lang]} className="min-h-11 flex-1 rounded-xl bg-paper px-3 font-mono ring-1 ring-line" />
                  <Button type="submit" variant="ink">{t("facts.save")}</Button>
                </form>
              ) : (
                <div className="mt-1.5 flex items-end justify-between gap-3">
                  <p className={cn("text-2xl font-bold", k === "handle" && "font-mono text-xl", !v && "text-muted/70 text-lg font-medium italic")}>
                    {v ?? t("facts.missing")}
                  </p>
                  <button onClick={() => p.onEdit(k)} className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold text-saffron-deep hover:bg-paper-2">
                    <Pencil className="size-3.5" /> {t("facts.edit")}
                  </button>
                </div>
              )}
              {k === "handle" && v && <p className="mt-1 text-xs text-muted">{spellHandle(draft.facts.handle!, lang)}</p>}
            </Card>
          );
        })}
      </div>

      <details className="rounded-2xl bg-paper-2 px-5 py-3 text-sm">
        <summary className="cursor-pointer font-semibold">{t("facts.from")}</summary>
        <p className="mt-2 italic text-muted">“{draft.story}”</p>
      </details>

      {!p.asking && (
        <div className="flex flex-wrap items-center gap-3">
          <VoiceOrb size="md" state={p.voiceState} level={p.level} onPress={p.onOrb} label={t("facts.listen")} />
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="lg" onClick={p.onYes}>
              <Check className="size-5" /> {t("facts.yes")}
            </Button>
            <Button variant="ghost" size="lg" onClick={p.onReadAgain}>
              <RotateCcw className="size-4" /> {t("facts.read")}
            </Button>
          </div>
          {p.interim && <p className="w-full text-muted">{p.interim}</p>}
        </div>
      )}
    </section>
  );
}

function ProofStep({ draft, update, onNext, voice }: { draft: Draft; update: (p: Partial<Draft>) => void; onNext: () => void; voice: ReturnType<typeof useVoice> }) {
  const { t, ai } = useApp();
  const [reading, setReading] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(draft.evidence?.source === "sample" ? "/sample-receipt.svg" : null);
  const ev = draft.evidence;
  const utrOk = ev?.utr ? /^\d{12}$/.test(ev.utr) : false;
  const mismatch = ev?.amount !== undefined && draft.facts.amount !== undefined && Math.round(ev.amount) !== Math.round(draft.facts.amount);

  async function takeFile(file: File, source: Evidence["source"], known?: Partial<Evidence>) {
    setNote(null);
    setReading(true);
    const buf = await file.arrayBuffer();
    const hash = await sha256(buf);
    setPreview(URL.createObjectURL(file));
    let read: Partial<Evidence> = known ?? {};
    if (!known) {
      if (ai) {
        const fd = new FormData();
        fd.append("image", file);
        const r = await fetch("/api/receipt", { method: "POST", body: fd }).catch(() => null);
        if (r?.ok) read = (await r.json()) as Partial<Evidence>;
        else setNote(t("proof.nokey"));
      } else setNote(t("proof.nokey"));
    }
    update({ evidence: { source, fileName: file.name, sha256: hash, ...read }, ...mark(draft, "evidence") });
    setReading(false);
  }

  async function takeSample() {
    const r = await fetch("/sample-receipt.svg");
    const blob = await r.blob();
    const d = new Date();
    await takeFile(new File([blob], "sample-receipt.svg", { type: "image/svg+xml" }), "sample", {
      utr: "412345678901",
      amount: 18000,
      payee: "rahul.k@ybl",
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    });
  }

  async function sayUtr() {
    try {
      const heard = await voice.listen();
      const digits = toAsciiDigits(heard.text).replace(/\D/g, "");
      if (ev) update({ evidence: { ...ev, utr: digits.slice(0, 12) } });
      else update({ evidence: { source: "upload", fileName: "spoken", sha256: "", utr: digits.slice(0, 12) } });
    } catch {
      /* the field stays editable */
    }
  }

  return (
    <section className="rise mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
      <div className="space-y-5">
        <div>
          <h1 className="display text-[clamp(2rem,5vw,3rem)]">{t("proof.title")}</h1>
          <p className="mt-2 text-muted">{t("proof.sub")}</p>
        </div>
        <Card className="p-6">
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-ink px-6 font-semibold text-white hover:bg-ink-2">
              <Upload className="size-5" /> {t("proof.upload")}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && void takeFile(e.target.files[0], "upload")} />
            </label>
            <Button variant="quiet" size="lg" onClick={() => void takeSample()}>
              <FileImage className="size-5" /> {t("proof.sample")}
            </Button>
          </div>
          {reading && (
            <p className="mt-4 flex items-center gap-2 text-muted"><Loader2 className="size-4 animate-spin" /> {t("proof.reading")}</p>
          )}
          {note && <p className="mt-4 rounded-xl bg-paper-2 px-4 py-3 text-sm">{note}</p>}

          {draft.category === "money" && (
            <div className="mt-6">
              <label htmlFor="utr" className="font-semibold">{t("proof.utr")}</label>
              <div className="mt-2 flex gap-2">
                <input
                  id="utr"
                  inputMode="numeric"
                  value={ev?.utr ?? ""}
                  onChange={(e) => {
                    const utr = e.target.value.replace(/\D/g, "").slice(0, 12);
                    update({ evidence: ev ? { ...ev, utr } : { source: "upload", fileName: "typed", sha256: "", utr } });
                  }}
                  className="min-h-12 flex-1 rounded-xl bg-paper px-4 font-mono text-lg tracking-wider ring-1 ring-line"
                  placeholder="412345678901"
                />
                <Button variant="ghost" onClick={() => void sayUtr()} disabled={voice.state === "listening"}>
                  {voice.state === "listening" ? <SpeakingBars active /> : null} {t("radar.speak")}
                </Button>
              </div>
              {ev?.utr ? (
                <p className={cn("mt-2 text-sm", utrOk ? "text-held" : "text-saffron-deep")}>{utrOk ? t("proof.utr.ok") : t("proof.utr.bad")}</p>
              ) : null}
            </div>
          )}

          {mismatch && (
            <div className="mt-5 rounded-2xl bg-[#fff4e8] p-4 ring-1 ring-saffron/40">
              <p className="font-semibold">{t("proof.mismatch", { a: formatINR(ev!.amount!), b: formatINR(draft.facts.amount!) })}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="ink" onClick={() => update({ facts: { ...draft.facts, amount: ev!.amount } })}>{formatINR(ev!.amount!)}</Button>
                <Button variant="ghost" onClick={() => update({ evidence: { ...ev!, amount: draft.facts.amount } })}>{formatINR(draft.facts.amount!)}</Button>
              </div>
            </div>
          )}
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={onNext}>
            {t("proof.continue")} <ArrowRight className="size-5" />
          </Button>
          {!ev && <Button variant="ghost" size="lg" onClick={onNext}>{t("proof.skip")}</Button>}
        </div>
      </div>

      <div className="space-y-4">
        <Card className="overflow-hidden">
          {preview ? (
            <div className="relative grid min-h-80 place-items-center bg-paper-2 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt={ev?.fileName ?? "payment screenshot"} className="max-h-96 rounded-xl shadow-[var(--shadow-card)]" />
            </div>
          ) : (
            <div className="glow grid aspect-square place-items-center">
              <Image src="/art3d/receipt.png" alt="" width={280} height={280} className="float size-64 object-contain mix-blend-multiply" />
            </div>
          )}
          {ev?.sha256 ? (
            <div className="border-t border-line p-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><Fingerprint className="size-4 text-saffron-deep" /> {t("proof.sealed")}</p>
              <p className="mt-1 break-all font-mono text-xs text-muted">{ev.sha256}</p>
              <p className="mt-1 text-xs text-muted">{t("proof.sealed.sub")}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {ev.amount !== undefined && (<><dt className="text-muted">Amount</dt><dd className="font-semibold">{formatINR(ev.amount)}</dd></>)}
                {ev.payee && (<><dt className="text-muted">Payee</dt><dd className="font-mono">{ev.payee}</dd></>)}
                {ev.date && (<><dt className="text-muted">Date</dt><dd>{ev.date}</dd></>)}
              </dl>
            </div>
          ) : null}
        </Card>
      </div>
    </section>
  );
}

function ReviewStep({ draft, update, voice, onSubmitted }: { draft: Draft; update: (p: Partial<Draft>) => void; voice: ReturnType<typeof useVoice>; onSubmitted: (ref: string) => void }) {
  const { t, lang, voiceLang } = useApp();
  const speakLine = async (v: { en: string; hi: string }) => voice.speak(await localizeLines([spoken(v, voiceLang)], voiceLang));
  const [drafting, setDrafting] = useState(!draft.complaint);
  const [identity, setIdentity] = useState<"no" | "checking" | "yes">("no");
  const [freeze, setFreeze] = useState(draft.category === "money");
  const [flag, setFlag] = useState(Boolean(draft.facts.handle));
  const [sending, setSending] = useState(false);
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  const sections = sectionsFor(draft.facts.scamType);
  const cluster = draft.facts.handle ? checkHandle(draft.facts.handle) : null;
  const play = playFor(draft.facts.scamType);

  useEffect(() => {
    if (draft.complaint) return;
    let alive = true;
    fetch("/api/draft", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft: { ...draft, lang }, utr: draft.evidence?.utr }),
    })
      .then((r) => r.json())
      .then((j: { complaint?: string }) => {
        if (!alive) return;
        // If the server is busy or down, the citizen still gets a complete complaint.
        const complaint = j.complaint || templateComplaint(draftRef.current, lang, draftRef.current.evidence?.utr);
        update({ complaint, ...mark(draftRef.current, "drafted") });
        setDrafting(false);
        void speakLine(SPOKEN.review);
      })
      .catch(() => {
        if (!alive) return;
        update({ complaint: templateComplaint(draftRef.current, lang, draftRef.current.evidence?.utr), ...mark(draftRef.current, "drafted") });
        setDrafting(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    const d = draftRef.current;
    if (sending) return;
    setSending(true);
    voice.hush();
    const ref = newRef();
    const submittedAt = Date.now();
    const report: Report = {
      ...d,
      ref,
      submittedAt,
      consents: { freeze, flag },
      identityChecked: identity === "yes",
      evidence: d.evidence ? { ...d.evidence, previewUrl: undefined } : undefined,
    };
    report.log = await buildLog(report, submittedAt, ref).catch(() => undefined);
    store.addReport(report);
    store.clearDraft();
    onSubmitted(ref);
  }

  async function sayToSubmit() {
    try {
      const heard = await voice.listen();
      const intent = parseIntent(heard.text, "submit");
      if (intent.kind === "submit") void submit();
      else await speakLine(SPOKEN.review);
    } catch {
      /* buttons remain */
    }
  }

  async function recordConsent() {
    await speakLine(SPOKEN.consent);
    try {
      const heard = await voice.listen();
      const intent = parseIntent(heard.text, "submit");
      const yes = intent.kind === "submit" || intent.kind === "yes";
      update({ onBehalf: { ...(draftRef.current.onBehalf ?? { relation: "", victimName: "", helperName: "" }), consent: yes, consentWords: heard.text }, ...mark(draftRef.current, "consent") });
    } catch {
      /* stays unrecorded */
    }
  }

  const ob = draft.onBehalf;
  const canSubmit = !drafting && Boolean(draft.complaint?.trim()) && (!ob || ob.consent);

  return (
    <section className="rise mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-5">
        <div>
          <h1 className="display text-[clamp(2rem,5vw,3rem)]">{t("review.title")}</h1>
          <p className="mt-2 text-muted">{t("review.sub")}</p>
        </div>

        {cluster && cluster.count > 0 && (
          <div className="rise flex items-start gap-4 rounded-[var(--radius-card)] bg-sos-soft p-5 ring-1 ring-[#f6d4d4]">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-sos"><AlertTriangle className="size-6" /></span>
            <div>
              <p className="font-bold text-[#991b1b]">{t("cluster.title", { n: cluster.count, handle: draft.facts.handle ?? "" })}</p>
              <p className="mt-1 text-sm text-[#991b1b]/80">{t("cluster.sub")}</p>
            </div>
          </div>
        )}

        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <Landmark className="size-6 text-saffron-deep" />
            <div>
              <p className="font-semibold">{identity === "yes" ? t("review.identity.done") : t("review.identity")}</p>
              <Pill className="mt-1 bg-paper-2 text-muted">{t("review.simulated")}</Pill>
            </div>
          </div>
          {identity === "yes" ? (
            <BadgeCheck className="size-7 text-held" />
          ) : (
            <Button variant="ghost" disabled={identity === "checking"} onClick={() => { setIdentity("checking"); setTimeout(() => setIdentity("yes"), 1100); }}>
              {identity === "checking" ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />} DigiLocker
            </Button>
          )}
        </Card>

        {ob && (
          <Card className="space-y-3 p-5">
            <p className="flex items-center gap-2 font-semibold"><UsersRound className="size-5 text-saffron-deep" /> {t("review.behalf")}{ob.relation ? ` · ${ob.relation}` : ""}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">
                {t("review.victim")}
                <input value={ob.victimName} onChange={(e) => update({ onBehalf: { ...ob, victimName: e.target.value } })} className="mt-1 min-h-11 w-full rounded-xl bg-paper px-3 ring-1 ring-line" />
              </label>
              <label className="text-sm font-medium">
                {t("review.helper")}
                <input value={ob.helperName} onChange={(e) => update({ onBehalf: { ...ob, helperName: e.target.value } })} className="mt-1 min-h-11 w-full rounded-xl bg-paper px-3 ring-1 ring-line" />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium">{t("review.consent")}:</p>
              {ob.consent ? (
                <Pill className="bg-held-soft text-held"><Check className="size-3.5" /> {t("review.consent.ok")}{ob.consentWords ? ` · “${ob.consentWords}”` : ""}</Pill>
              ) : (
                <Button variant="quiet" onClick={() => void recordConsent()} disabled={voice.state === "listening"}>
                  {voice.state === "listening" ? <SpeakingBars active /> : null} {t("review.consent.ask")}
                </Button>
              )}
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <label htmlFor="complaint" className="font-semibold">{t("review.complaint")}</label>
            {voice.state === "speaking" && <SpeakingBars active />}
          </div>
          {drafting ? (
            <p className="mt-4 flex items-center gap-2 text-muted"><Loader2 className="size-4 animate-spin" /> {t("review.drafting")}</p>
          ) : (
            <textarea
              id="complaint"
              value={draft.complaint ?? ""}
              onChange={(e) => update({ complaint: e.target.value })}
              rows={12}
              className="mt-3 w-full rounded-xl bg-paper p-4 leading-relaxed ring-1 ring-line"
            />
          )}
        </Card>

        <Card className="space-y-3 p-5">
          {draft.category === "money" && (
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={freeze} onChange={(e) => setFreeze(e.target.checked)} className="size-5 accent-[var(--color-ink)]" />
              <span>{t("review.freeze")} <span className="text-xs text-muted">({t("review.simulated")})</span></span>
            </label>
          )}
          {draft.facts.handle && (
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="size-5 accent-[var(--color-ink)]" />
              <span>{t("review.flag")}</span>
            </label>
          )}
        </Card>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" size="lg" disabled={!canSubmit || sending} onClick={() => void submit()}>
            {sending ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />} {t("review.submit")}
          </Button>
          <button onClick={() => void sayToSubmit()} disabled={!canSubmit} className="flex items-center gap-2 font-semibold text-saffron-deep disabled:opacity-40">
            {voice.state === "listening" ? <SpeakingBars active /> : null} {t("review.say")}
          </button>
        </div>
      </div>

      <aside className="space-y-5">
        <Card className="p-5">
          <p className="font-semibold">{t("review.sections")}</p>
          <ul className="mt-3 space-y-3">
            {sections.map((s) => (
              <li key={s.code + s.law} className="flex gap-3">
                <span className="h-fit shrink-0 self-start rounded-lg bg-violet-soft px-2 py-1 font-mono text-xs font-semibold text-violet">{sectionLabel(s)}</span>
                <span className="text-sm">{s.title[lang]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">{t("review.sections.note")}</p>
        </Card>
        {play && (
          <Card className="bg-held-soft p-5 ring-[#cdebd8]">
            <p className="eyebrow text-held">{t("review.next")}</p>
            <ol className="mt-3 space-y-3">
              {play.firstHour.map((s, i) => (
                <li key={i} className="flex gap-3 text-[0.95rem]">
                  <span className="font-mono font-semibold text-held">{i + 1}</span> {s[lang]}
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-[#cdebd8] pt-3 text-sm font-semibold">{play.truth[lang]}</p>
          </Card>
        )}
      </aside>
    </section>
  );
}
