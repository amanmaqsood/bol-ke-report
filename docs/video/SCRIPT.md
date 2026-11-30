# Demo video: script, shot list and recording guide

Target length: **2:50**, hard limit 3:00. Upload to YouTube as **Unlisted** (not Private).

Open the teleprompter: double-click `docs/video/teleprompter.html`. Space starts and pauses, ↑ ↓ change speed, M mirrors, R restarts.

## Before you record (10 minutes)

1. Use Chrome on your laptop at https://bol-ke-report.vercel.app. Press Cmd and + once so the page is at 110%.
2. Open the page once and allow the microphone. Turn the speaker icon on (voice on) so judges hear the app speak.
3. Clear old demo data so Scam Radar shows a clean count: open the browser console on the site and run `localStorage.clear()`, then reload.
4. Quiet room, phone on silent, laptop on charge. Wear earphones with a mic if your laptop mic picks up the app's voice.
5. Recording tool: QuickTime Player → File → New Screen Recording → Options → Microphone: your mic. Or OBS if you prefer.
6. Do one practice run. AI replies take a few seconds; you will cut the waiting out afterwards.

## The script

The teleprompter has the same 11 scenes with exactly what to click and say. Short version:

| Scene | Page | Do | Say |
|---|---|---|---|
| 1 · 0:00 | Home | Let the phone animation play | "Last year, Indians filed nineteen lakh financial fraud complaints…" |
| 2 · 0:14 | Home | Scroll to "What happens after you speak" | "That form asks a frightened person… By then, the money has moved." |
| 3 · 0:30 | Home | Hover "Tap and speak" | "This is Bol Ke Report. You report fraud by speaking, in Hindi, English, or eleven Indian languages." |
| 4 · 0:38 | Report → Story | Click Tap and speak, then the big mic | To the app: *"Telegram pe job ke liye atharah hazaar PhonePe se bhej diye aaj subah, rahul dot k at the rate ybl ko."* |
| 5 · 0:55 | Report → Check | Let it read back; it listens by itself | "It pulled out the amount…" To the app: *"Nahi, atharah hazaar nahi, aath hazaar."* then *"Haan."* |
| 6 · 1:20 | Report → Proof | Use the sample receipt → click ₹18,000 → Continue | "One screenshot. It reads the UTR, fingerprints the image… notices the amount doesn't match." |
| 7 · 1:38 | Report → Send | Click "Or say haan, bhejo" | "Written only from facts I confirmed… already in fourteen other reports." To the app: *"Haan, bhejo."* |
| 8 · 1:58 | Track | Scroll to the action kit, click Verify chain | "Registered… the exact words for the 1930 call, a letter for my bank, and a tamper-proof evidence chain." |
| 9 · 2:15 | Scam Radar | Click the mic next to the search box | To the app: *"rahul dot k at the rate ybl"* "Before you pay, ask. My report now warns the next person." |
| 10 · 2:28 | Footer → Cyber Cell Desk | Point at "your report" | "It listens in eleven Indian languages. And on the other side, a cyber cell desk…" |
| 11 · 2:42 | Home (bottom) | Scroll to the dark banner | "We'll start with one district cyber cell… Ek vaakya kaafi hai. One sentence is enough." |

## Editing (15 minutes)

1. Open the recording in iMovie or CapCut.
2. Cut the silent waits while the AI thinks. Keep the read-back audio, judges should hear the app speak.
3. Check the length is under 3:00.
4. Export 1080p.

## Upload

- Visibility: **Unlisted**
- Title: `Bol Ke Report: report cyber fraud by speaking (India Runs on Voice, Round 2)`
- Description:

```
Bol Ke Report lets anyone in India report online money fraud by speaking, in Hindi, English or Hinglish. It reads every fact back, takes corrections by voice, checks the payment screenshot, and writes the complaint. Scam Radar warns the next person before they pay.

Live: https://bol-ke-report.vercel.app
Code: https://github.com/amanmaqsood/bol-ke-report

Independent prototype for the India Runs on Voice hackathon (Scaler x Wispr Flow). Not a Government of India service. Bank and police steps are simulated. For a real fraud, call 1930 or visit cybercrime.gov.in.
```

## If something goes wrong while recording

- The mic doesn't start: click the lock icon in the address bar → Microphone → Allow, then reload.
- The app mishears you: that's fine to keep. Correct it by voice; it shows the read-back loop working.
- The AI is slow or down: the app falls back to built-in rules, so keep going.
