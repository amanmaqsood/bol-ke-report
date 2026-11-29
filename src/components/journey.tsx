"use client";
import Image from "next/image";
import { useApp } from "./app-provider";
import { Reveal } from "./motion";

// "From a sentence to a bank alert": the four things that happen after a
// citizen speaks, joined by a path with a pulse travelling along it.

const STAGES = [
  {
    img: "/art3d/mic.png",
    title: { en: "You speak", hi: "आप बोलते हैं" },
    body: { en: "“Telegram pe job ke liye 18000 bhej diye”", hi: "“टेलीग्राम पे जॉब के लिए 18000 भेज दिए”" },
    tag: { en: "~20 seconds", hi: "~20 सेकंड" },
  },
  {
    img: "/art3d/document.png",
    title: { en: "Facts, read back", hi: "बातें, पढ़कर सुनाई" },
    body: { en: "₹18,000 · PhonePe · Telegram · rahul.k@ybl. You say “haan”.", hi: "₹18,000 · PhonePe · Telegram · rahul.k@ybl। आप बोलते हैं “हाँ”।" },
    tag: { en: "every fact confirmed", hi: "हर बात पक्की" },
  },
  {
    img: "/art3d/receipt.png",
    title: { en: "Complaint, written", hi: "शिकायत, लिखी हुई" },
    body: { en: "UTR from the screenshot, sections from a fixed table, your words quoted.", hi: "स्क्रीनशॉट से UTR, तय तालिका से धाराएँ, आपके अपने शब्द।" },
    tag: { en: "nothing sent without you", hi: "आपकी मर्ज़ी से ही" },
  },
  {
    img: "/art3d/shield.png",
    title: { en: "Bank alerted, others warned", hi: "बैंक को सूचना, दूसरे सावधान" },
    body: { en: "A hold request goes out and the UPI ID lights up on Scam Radar.", hi: "पैसे रोकने का अनुरोध जाता है और UPI ID स्कैम रडार पर दिखने लगती है।" },
    tag: { en: "simulated in prototype", hi: "प्रोटोटाइप में नकली" },
  },
];

export function Journey() {
  const { lang } = useApp();
  return (
    <section className="mx-auto mt-24 max-w-7xl px-5">
      <Reveal className="max-w-2xl">
        <p className="eyebrow text-saffron-deep">{lang === "hi" ? "एक वाक्य से बैंक तक" : "From one sentence to a bank alert"}</p>
        <h2 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.6rem)]">
          {lang === "hi" ? "बोलने के बाद क्या होता है।" : "What happens after you speak."}
        </h2>
      </Reveal>

      <div className="relative mt-12">
        {/* The path, desktop only */}
        <svg className="pointer-events-none absolute left-0 right-0 top-[32px] hidden h-24 w-full lg:block" viewBox="0 0 1200 96" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="jr" x1="0" x2="1">
              <stop offset="0" stopColor="#ff9a3d" />
              <stop offset="0.55" stopColor="#7c5cf0" />
              <stop offset="1" stopColor="#22c55e" />
            </linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <path id="journey-path" d="M150 20 C 300 90, 300 -40, 450 20 S 600 90, 750 20 S 900 -40, 1050 20" fill="none" stroke="#ebe8e1" strokeWidth="3" />
          <path d="M150 20 C 300 90, 300 -40, 450 20 S 600 90, 750 20 S 900 -40, 1050 20" fill="none" stroke="url(#jr)" strokeWidth="3" strokeDasharray="10 14" className="path-pulse" />
          <circle r="10" fill="#ff9a3d" filter="url(#glow)" opacity="0.8">
            <animateMotion dur="5s" repeatCount="indefinite" rotate="auto">
              <mpath href="#journey-path" />
            </animateMotion>
          </circle>
          <circle r="5" fill="#fff" stroke="#f7821b" strokeWidth="2">
            <animateMotion dur="5s" repeatCount="indefinite">
              <mpath href="#journey-path" />
            </animateMotion>
          </circle>
        </svg>

        <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((s, i) => (
            <Reveal as="li" key={i} delay={i * 140} className="relative">
              <div className="relative z-10 mx-auto grid size-[104px] place-items-center rounded-full bg-card ring-1 ring-line shadow-[var(--shadow-card)] lg:mx-0 lg:ml-[calc(50%-52px)]">
                <Image src={s.img} alt="" width={84} height={84} className="size-20 object-contain mix-blend-multiply" />
                <span className="absolute -right-1 -top-1 grid size-8 place-items-center rounded-full bg-ink font-mono text-sm font-semibold text-white">{i + 1}</span>
              </div>
              <div className="mt-5 text-center">
                <h3 className="text-xl font-bold">{s.title[lang]}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{s.body[lang]}</p>
                <span className="mt-3 inline-block rounded-full bg-paper-2 px-3 py-1 text-xs font-semibold text-muted">{s.tag[lang]}</span>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
