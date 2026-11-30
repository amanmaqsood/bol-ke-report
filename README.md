# Bol Ke Report

**Report online money fraud by speaking, in 13 Indian languages including Hinglish.**

Bol Ke Report is a voice-first prototype for the *Public infrastructure and civic services* track of the India Runs on Voice hackathon (Scaler × Wispr Flow). Built during the hackathon, 29–30 November 2026.

**[Live demo](https://bol-ke-report.vercel.app)** · **[Pitch deck (PDF)](docs/Bol-Ke-Report-Pitch-Deck.pdf)** · **[Demo video script](docs/video/SCRIPT.md)**

> Independent prototype. It is not a Government of India service and is not connected to the National Cyber Crime Reporting Portal, the 1930 helpline, any bank or the police. Report registration, bank holds and case progress are simulated. For a real fraud, call **1930** or use **cybercrime.gov.in**.

![Home screen](docs/home.png)

## The problem

In 2024 Indians filed about 19 lakh financial fraud complaints on the National Cyber Crime Reporting Portal and reported losing about ₹22,845 crore (Ministry of Home Affairs, Lok Sabha reply, 22 July 2025). That count only includes people who finished a complaint.

A bank can only try to hold the money if the complaint reaches it quickly. But the online form asks a scared person to choose a legal category and fill in identity details before they can say what happened. Our walkthrough counted 13 screens and 47 fields with no autosave. Today's workaround is to call a son, a nephew or a cyber café to fill it in for them, and by then the money has usually moved through several accounts.

## What it does

The citizen presses one button and tells the story the way they would tell a friend:

> "Telegram pe job ke liye 18000 PhonePe se bhej diye aaj subah rahul.k@ybl ko"

1. **Speak.** The app transcribes it and pulls out the amount, payment app, where the scam started, date and time, and the scammer's UPI ID or phone number.
2. **Hear it back.** Each fact is read aloud while its card lights up. Amounts over ₹10,000 are read twice. UPI IDs are spelled letter by letter. The citizen says "haan" to confirm or corrects one fact by voice: "nahi, 18000 nahi, 8000". If a fact is missing, the app asks only for that one, and "pata nahi" skips it.
3. **Add proof.** A payment screenshot is fingerprinted with SHA-256 and the UTR is checked for 12 digits. With a key, the UTR, amount, date and payee are read off the image, and any mismatch with what was said is flagged.
4. **Review and send.** A complaint is drafted from confirmed facts only. The legal sections come from a fixed table in code, never from the model. The citizen confirms by saying "haan, bhejo".
5. **Track.** A reference number is read aloud digit by digit, followed by a simulated recovery timeline.

Around that core flow:

- **Scam Radar: "Before you pay, ask."** Say or type a UPI ID or phone number to see whether others have reported it. A citizen's own report warns the next check straight away. All radar data in the prototype is synthetic.
- **Scam Playbook.** A curated library of nine fraud types (job tasks, UPI collect requests, "digital arrest", fake KYC, fake customer care, investment apps, sextortion, loan apps, account takeover) with how each one works, the red flags, and what to do in the first hour. The review screen uses it to tell the citizen their next steps.
- **Filing for a parent or friend.** "Main apni mummy ke liye bhar raha hoon" switches the report to filing on someone's behalf and records the victim's spoken consent.
- **Safety guard.** If someone starts saying an OTP, PIN, CVV, password, card number or Aadhaar number, the app removes it from the transcript before it goes anywhere and tells them never to share it.
- **13 speaking languages.** Hindi, English, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Urdu (right to left) and Assamese. The read-back and questions are spoken in the same language (translated on the server when a key is set), and digits in every Indian script are understood.
- **Action kit.** After submitting, the citizen gets the exact words for the 1930 call, a hold request for their bank with the UTR, a printable complaint and a WhatsApp share.
- **Evidence chain.** Each step (story, confirmation, screenshot, draft, consent, submission) is hashed with the previous hash, so any change breaks the chain. "Verify chain" recomputes it in the browser.
- **"Is this a scam?"** Speak or paste a suspicious message or describe a call. It names the Playbook pattern, quotes each red flag, checks any UPI ID on Scam Radar and answers aloud. Works without a key.
- **Alert my family.** One tap sends a trusted relative a WhatsApp message, from the scam check ("I think someone is trying to scam me, call me now") and after a report (with the reference number). The number stays on the device.
- **Microphone check.** Pick a microphone and watch a live level bar before speaking; the choice is used for recording.
- **Cluster alert.** "This UPI ID already appears in 14 other reports" on the review and track screens.
- **Cyber Cell Desk** (`/desk`). The officer's side: an urgency-sorted queue (minutes since the money left, amount, repeat UPI IDs, completeness), a readiness checklist, linked cases and simulated hold, flag and assign actions.
- **The 1930 lane** stays on every screen. Large text mode, a voice on/off switch, and a full Hindi interface are available too.

## How voice is handled

| Situation | What the app does |
| --- | --- |
| Regional languages | Pick one of 13 languages. Transcription is told the language; read-back lines are translated and spoken in it; yes/no words are understood in each. |
| Silence | Recording stops 2.2 s after the person stops speaking, and always by 90 s. |
| Too quiet or noisy | The app measures the noise floor in the first 400 ms. If no speech rises above it, it says "Awaaz saaf nahi aayi, phone thoda paas laake phir se boliye". After two failed tries it opens the typing box with whatever was heard. |
| Accents | Every transcription request carries a vocabulary hint: payment apps, scam words, UPI handles (@ybl, @okaxis), and number words such as hazaar, lakh and sau. |
| Mixed languages | Hindi, English and Hinglish are accepted in the same sentence, in Latin script or Devanagari. "atharah hazaar", "18 thousand", "18k", "₹18,000" and "अठारह हज़ार" all become 18000. "dedh lakh" becomes 150000. |
| Misheard input | No fact is saved until the citizen confirms it. The person's own digits override the model's reading. |
| No AI key, or the model fails | Every model call has a timeout and a rule-based fallback, so the full flow still works. Without a key, the browser's built-in speech recognition (hi-IN, en-IN) and voices are used. |

## Run it

```bash
docker compose up
```

Open http://localhost:3000. No `.env` file or key is needed: the main screen and the whole report flow work with built-in speech and rules. Screenshot reading shows "key not set" without a key.

To use OpenAI for transcription, extraction, drafting, receipt reading and the spoken voice:

```bash
cp .env.example .env    # add OPENAI_API_KEY
docker compose up --build
```

| Variable | Default | Used for |
| --- | --- | --- |
| `OPENAI_API_KEY` | empty | All model calls. Server side only. |
| `OPENAI_MODEL` | `gpt-4.1-mini` | Fact extraction, complaint drafting, receipt reading |
| `OPENAI_TRANSCRIBE_MODEL` | `gpt-4o-mini-transcribe` | Speech to text |
| `OPENAI_TTS_MODEL` | `gpt-4o-mini-tts` | Spoken replies |
| `OPENAI_TTS_VOICE` | `sage` | Voice name |

Local development:

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 47 unit tests
npm run bench      # extraction benchmark: 49 labelled sentences, writes bench/results.md
npm run lint
npm run build
```

### A two-minute walkthrough for judges

1. On the home page, choose **Fake job offer on Telegram**. The facts appear and are read aloud.
2. Press **Yes, that's right**, or press the mic and say "nahi, 8000" to watch the amount change.
3. Choose **Use the sample receipt**, then **Continue**.
4. Read the complaint, then submit it. The reference number is spoken.
5. Open **Scam Radar** and check `rahul.k@ybl`. Your report is now counted.
6. Switch to **हिं** and try **UPI collect-request trap**, which is told in Devanagari.

## Measured accuracy

On 49 hand-labelled sentences (Hinglish, English, Devanagari Hindi, nine regional scripts and speech-to-text style), the rule-based extractor that runs with no AI key gets **149 of 154 fields right (97%)**. Full tables and every miss: [bench/results.md](bench/results.md). The sentences were written by us, so treat it as a regression check, not an independent evaluation.

## How it is built

Next.js 16, React 19, TypeScript and Tailwind CSS 4, with the OpenAI API on the server and Zod validation. Drafts and reports are kept in the citizen's own browser storage, and nothing is stored on the server. Audio is transcribed and then discarded.

```
src/lib/numbers.ts      Hinglish and Devanagari number reading
src/lib/extract.ts      Rule-based fact extraction (amount, app, platform, date, handle, scam type)
src/lib/intents.ts      "haan", "nahi, 8000", "pata nahi", "bhejo", filing for a relative
src/lib/sensitive.ts    OTP, PIN, CVV, card and Aadhaar redaction
src/lib/legal.ts        Fixed BNS 2023 and IT Act 2000 reference table
src/lib/playbook.ts     Scam Playbook library
src/lib/radar.ts        Seeded synthetic Scam Radar data
src/lib/ai.ts           Five bounded OpenAI calls with timeouts
src/hooks/use-voice.ts  Recording, silence and noise detection, browser fallback, speech output
src/components/         Report flow, track, radar and content pages
```

The model reads and drafts. It never chooses the legal section, decides whether a complaint is valid, submits anything, or touches money. Those steps are deterministic code or are clearly marked as simulated.

### Dependencies and what happens if they fail

| Dependency | If it is slow, costly or down |
| --- | --- |
| OpenAI transcription | Browser speech recognition, then typing |
| OpenAI text-to-speech | Browser voices |
| OpenAI extraction and drafting | Rule-based extraction and a template complaint |
| OpenAI vision for receipts | Sample receipt, or the UTR spoken or typed |

The voice layer sits behind one hook and two API routes, so an Indian-language provider such as Sarvam AI can replace it without touching the flow.

## Sources

- Ministry of Home Affairs, Lok Sabha Unstarred Question 344, 22 July 2025: complaint and loss figures for 2024.
- The 3D icons in `public/art3d` are object-only renders generated for this project; see [UI-SOURCES.md](UI-SOURCES.md).
