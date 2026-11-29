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

Lines in **bold** are what you say. Lines starting with SAY TO THE APP are spoken into the app's mic, not to the viewer.

### 0:00 – 0:14 · Hook
SHOW: home page, the phone animation playing.
**"Last year Indians filed nineteen lakh financial fraud complaints and reported losing over twenty-two thousand crore rupees. And that only counts the people who managed to finish the form."**

### 0:14 – 0:30 · Problem
SHOW: stay on home, slowly scroll to "What happens after you speak".
**"That form asks a frightened person to pick a legal category and fill forty-seven fields, in English, before they can even say what happened. Most people just call a relative for help. By then the money has moved."**

### 0:30 – 0:38 · Product
SHOW: scroll back up, hover on "Tap and speak".
**"This is Bol Ke Report. You report fraud by speaking, in Hindi, English or both."**

### 0:38 – 1:20 · Live voice report
SHOW: click **Tap and speak**, then press the big mic.
SAY TO THE APP: *"Telegram pe job ke liye atharah hazaar PhonePe se bhej diye aaj subah, rahul dot k at the rate ybl ko."*
(Wait. The facts appear and the app reads them back.)
**"It pulled out the amount, the app, where it started, when, and the UPI ID, and it reads every fact back to me."**
When it asks "Is this right?":
SAY TO THE APP: *"Nahi, atharah hazaar nahi, aath hazaar."*
**"I can correct it just by speaking."**
(The amount changes to ₹8,000 and is read back.)
SAY TO THE APP: *"Haan."*

### 1:20 – 1:38 · Proof
SHOW: click **Use the sample receipt**.
**"One screenshot. It reads the UTR, fingerprints the image so it can't be altered, and it notices the amount doesn't match what I said."**
SHOW: click **₹18,000** in the mismatch box, then **Continue**.

### 1:38 – 2:02 · Review and send
SHOW: the drafted complaint, then the legal sections and "What to do in the next hour".
**"The complaint is written only from facts I confirmed. The legal sections come from a fixed table, never from the AI. And it tells me exactly what to do in the next hour."**
SHOW: click **Or say "haan, bhejo"**.
SAY TO THE APP: *"Haan, bhejo."*
SHOW: the Track page, the REGISTERED stamp lands.
**"Registered. It reads my reference number aloud. In this prototype, the bank and police steps are simulated and clearly labelled."**

### 2:02 – 2:20 · Scam Radar
SHOW: click **Scam Radar**, press the mic button.
SAY TO THE APP: *"rahul dot k at the rate ybl"*
**"Before you pay, ask. My report now warns the next person who is about to send money to the same ID."**

### 2:20 – 2:38 · More languages, and the other side
SHOW: home page, the "11 languages" line cycling; then open **Cyber Cell Desk** from the footer.
**"It listens in eleven Indian languages and answers in the same one. And on the other side, a cyber cell desk sorts every report by how much time is left to stop the money, with the UTR, the evidence and repeat UPI IDs already linked."**

### 2:38 – 2:52 · Close
SHOW: the dark "Money left your account" banner at the bottom of the home page.
**"We'll start with one district cyber cell, and grow through the people who already help victims: families, WhatsApp groups and bank staff. Bol Ke Report. Ek vaakya kaafi hai. One sentence is enough."**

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
