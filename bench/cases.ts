import type { ScamType } from "../src/lib/types";

// Labelled sentences for the extraction benchmark. Each label is what a
// person reading the sentence would write down. Fields the sentence does not
// state are left out and are not scored. "Today" is Sunday 29 Nov 2026.

export interface Case {
  group: "Hinglish" | "English" | "Hindi (Devanagari)" | "Regional languages" | "Speech-to-text style";
  text: string;
  expect: { amount?: number; app?: string; platform?: string; handle?: string; date?: string; scamType?: ScamType };
}

export const CASES: Case[] = [
  // Hinglish
  { group: "Hinglish", text: "Telegram pe job ke liye 18000 PhonePe se bhej diye aaj subah rahul.k@ybl ko", expect: { amount: 18000, app: "PhonePe", platform: "Telegram", handle: "rahul.k@ybl", date: "2026-11-29", scamType: "job" } },
  { group: "Hinglish", text: "kal shaam ek call aaya bola KYC update karo warna account band, maine Google Pay se 24,500 bhej diye", expect: { amount: 24500, app: "Google Pay", platform: "Phone call", date: "2026-11-28", scamType: "kyc" } },
  { group: "Hinglish", text: "Instagram pe ek ladki ne video call kiya aur ab blackmail kar rahi hai", expect: { platform: "Instagram", scamType: "sextortion" } },
  { group: "Hinglish", text: "OLX pe sofa bech raha tha, buyer ne QR bheja scan karne ko, 12500 kat gaye", expect: { amount: 12500, platform: "OLX", scamType: "upi_collect" } },
  { group: "Hinglish", text: "Paytm se paanch hazaar gaye refund ke naam pe customer care wale ne liye", expect: { amount: 5000, app: "Paytm", scamType: "customer_care" } },
  { group: "Hinglish", text: "CBI officer ne video call pe digital arrest bola aur maine dedh lakh net banking se transfer kiye", expect: { amount: 150000, app: "Bank transfer", platform: "Video call", scamType: "digital_arrest" } },
  { group: "Hinglish", text: "3 din pehle WhatsApp group mein trading tips mile, 65000 invest kiye, ab withdraw nahi ho raha", expect: { amount: 65000, platform: "WhatsApp", date: "2026-11-26", scamType: "investment" } },
  { group: "Hinglish", text: "parso raat 9 baje loan app wale ne 6000 kaat liye aur ab contacts ko message bhej rahe", expect: { amount: 6000, date: "2026-11-27", scamType: "loan_app" } },
  { group: "Hinglish", text: "KBC lottery jeetne ka message aaya, processing fee 2,500 rupaye PhonePe kiye", expect: { amount: 2500, app: "PhonePe", platform: "SMS", scamType: "lottery" } },
  { group: "Hinglish", text: "maine 18000 bheje, nahi nahi 8000 rupaye bheje, GPay se", expect: { amount: 8000, app: "Google Pay" } },
  { group: "Hinglish", text: "number tha 98765 43210, usne bola bijli connection kat jayega, 3200 Paytm kiye", expect: { amount: 3200, app: "Paytm", handle: "+91 98765 43210" } },
  { group: "Hinglish", text: "rahul dot k at the rate ybl ko atharah hazaar bheje telegram task ke liye", expect: { amount: 18000, platform: "Telegram", handle: "rahul.k@ybl", scamType: "job" } },
  { group: "Hinglish", text: "aaj dopahar 2 baje Amazon pay se 999 gaye, fake delivery link tha", expect: { amount: 999, app: "Amazon Pay", platform: "Website or app", date: "2026-11-29" } },
  { group: "Hinglish", text: "facebook marketplace pe army wala bol ke car bech raha tha, advance 15 hazaar diye", expect: { amount: 15000, platform: "Facebook", scamType: "marketplace" } },
  { group: "Hinglish", text: "BHIM app se 4500 ki collect request accept kar li galti se", expect: { amount: 4500, app: "BHIM", scamType: "upi_collect" } },

  // English
  { group: "English", text: "I got a call from someone claiming to be from my bank. I shared details and lost Rs 45,000 by card yesterday.", expect: { amount: 45000, app: "Card", platform: "Phone call", date: "2026-11-28" } },
  { group: "English", text: "Received a WhatsApp message about a part time job liking YouTube videos. Paid 3000 to hrdesk.jobs@ybl today.", expect: { amount: 3000, platform: "WhatsApp", handle: "hrdesk.jobs@ybl", date: "2026-11-29", scamType: "job" } },
  { group: "English", text: "Someone on Telegram promised double returns on crypto, I invested 1.2 lakh through bank transfer", expect: { amount: 120000, app: "Bank transfer", platform: "Telegram", scamType: "investment" } },
  { group: "English", text: "A fake customer care number for my airline refund took 7,800 via Google Pay on 25 Nov", expect: { amount: 7800, app: "Google Pay", date: "2026-11-25", scamType: "customer_care" } },
  { group: "English", text: "I scanned a QR code a buyer sent on OLX and 9,000 was debited from my account", expect: { amount: 9000, platform: "OLX", scamType: "upi_collect" } },
  { group: "English", text: "My Instagram account was hacked and they are asking my friends for money", expect: { platform: "Instagram", scamType: "hacking" } },
  { group: "English", text: "A man said he was from customs, my parcel had drugs, I paid 2 lakh by NEFT", expect: { amount: 200000, app: "Bank transfer", scamType: "digital_arrest" } },
  { group: "English", text: "Lost twenty five thousand rupees on PhonePe to kyc.update.desk@paytm last Monday", expect: { amount: 25000, app: "PhonePe", handle: "kyc.update.desk@paytm", date: "2026-11-23", scamType: "kyc" } },
  { group: "English", text: "Loan app recovery agents are threatening me and messaging my contacts", expect: { scamType: "loan_app" } },
  { group: "English", text: "I won a lottery prize message and paid a fee of 1,999 on Paytm", expect: { amount: 1999, app: "Paytm", scamType: "lottery" } },

  // Hindi in Devanagari
  { group: "Hindi (Devanagari)", text: "कल शाम फोनपे से अठारह हज़ार रुपये भेजे", expect: { amount: 18000, app: "PhonePe", date: "2026-11-28" } },
  { group: "Hindi (Devanagari)", text: "टेलीग्राम पर नौकरी के नाम पर 12000 रुपये गए", expect: { amount: 12000, platform: "Telegram", scamType: "job" } },
  { group: "Hindi (Devanagari)", text: "पुलिस बनकर वीडियो कॉल पर धमकी दी और डेढ़ लाख ले लिए", expect: { amount: 150000, platform: "Video call", scamType: "digital_arrest" } },
  { group: "Hindi (Devanagari)", text: "पेटीएम से पाँच हज़ार कटे, कस्टमर केयर वाले ने ठगा", expect: { amount: 5000, app: "Paytm", scamType: "customer_care" } },
  { group: "Hindi (Devanagari)", text: "आज सुबह गूगल पे से 2500 रुपये भेजे", expect: { amount: 2500, app: "Google Pay", date: "2026-11-29" } },
  { group: "Hindi (Devanagari)", text: "व्हाट्सएप पर लॉटरी का मैसेज आया, 999 रुपये दिए", expect: { amount: 999, platform: "WhatsApp", scamType: "lottery" } },
  { group: "Hindi (Devanagari)", text: "OLX वाले buyer ने Google Pay पर request भेजी, PIN डाला और कल 12500 कट गए", expect: { amount: 12500, app: "Google Pay", platform: "OLX", date: "2026-11-28", scamType: "upi_collect" } },
  { group: "Hindi (Devanagari)", text: "मेरे खाते से ३५००० रुपये कट गए, नेट बैंकिंग से", expect: { amount: 35000, app: "Bank transfer" } },

  // Regional languages (as speech-to-text writes them: native script mixed with English words)
  { group: "Regional languages", text: "டெலிகிராம்ல வேலைக்காக 18000 ரூபாய் PhonePe மூலமா அனுப்பினேன்", expect: { amount: 18000, app: "PhonePe", platform: "Telegram", scamType: "job" } },
  { group: "Regional languages", text: "OLX buyer request পাঠাল, PIN দিলাম, 12500 কেটে গেল", expect: { amount: 12500, platform: "OLX", scamType: "upi_collect" } },
  { group: "Regional languages", text: "Refund साठी customer care ला call केला, 9800 गेले", expect: { amount: 9800, platform: "Phone call", scamType: "customer_care" } },
  { group: "Regional languages", text: "Loan app వాళ్ళు 6000 కట్ చేశారు", expect: { amount: 6000, scamType: "loan_app" } },
  { group: "Regional languages", text: "KYC update ಮಾಡಿ ಅಂತ call ಬಂತು, 24500 ಹೋಯ್ತು", expect: { amount: 24500, platform: "Phone call", scamType: "kyc" } },
  { group: "Regional languages", text: "WhatsApp પર job ની offer આવી, ૧૫૦૦૦ રૂપિયા ભર્યા", expect: { amount: 15000, platform: "WhatsApp", scamType: "job" } },
  { group: "Regional languages", text: "Google Pay വഴി 7000 രൂപ പോയി", expect: { amount: 7000, app: "Google Pay" } },
  { group: "Regional languages", text: "PhonePe ਨਾਲ ੮੦੦੦ ਰੁਪਏ ਭੇਜੇ", expect: { amount: 8000, app: "PhonePe" } },
  { group: "Regional languages", text: "PhonePe سے ۱۸۰۰۰ روپے بھیجے", expect: { amount: 18000, app: "PhonePe" } },

  // Speech-to-text style: lowercase, no punctuation, words split oddly
  { group: "Speech-to-text style", text: "telegram pe task ke 18 hazar phone pe kiye", expect: { amount: 18000, app: "PhonePe", platform: "Telegram", scamType: "job" } },
  { group: "Speech-to-text style", text: "g pay se 5k gaye kal raat", expect: { amount: 5000, app: "Google Pay", date: "2026-11-28" } },
  { group: "Speech-to-text style", text: "upi id rahul dot k at the rate ybl hai", expect: { handle: "rahul.k@ybl" } },
  { group: "Speech-to-text style", text: "das hazaar paanch sau rupaye paytm kiye 2 din pehle", expect: { amount: 10500, app: "Paytm", date: "2026-11-27" } },
  { group: "Speech-to-text style", text: "otp bata diya 482913 aur 20000 kat gaye", expect: { amount: 20000 } },
  { group: "Speech-to-text style", text: "aaj 4:20 pm ko 1,50,000 rtgs kiye fake cbi ko", expect: { amount: 150000, app: "Bank transfer", date: "2026-11-29", scamType: "digital_arrest" } },
  { group: "Speech-to-text style", text: "insta pe fake profile bana di meri photo se", expect: { platform: "Instagram", scamType: "fake_profile" } },
];
