import type { Category, ScamType } from "./types";

export const SCAM_LABEL: Record<ScamType, { en: string; hi: string }> = {
  job: { en: "Fake job or task offer", hi: "नकली नौकरी या टास्क ऑफ़र" },
  kyc: { en: "Fake KYC or account-block call", hi: "नकली KYC या अकाउंट बंद होने का कॉल" },
  customer_care: { en: "Fake customer care number", hi: "नकली कस्टमर केयर नंबर" },
  investment: { en: "Investment or trading fraud", hi: "निवेश या ट्रेडिंग धोखाधड़ी" },
  upi_collect: { en: "UPI collect-request or QR trap", hi: "UPI रिक्वेस्ट या QR कोड का जाल" },
  digital_arrest: { en: "Fake police or 'digital arrest' call", hi: "नकली पुलिस या 'डिजिटल अरेस्ट' कॉल" },
  sextortion: { en: "Blackmail after a video call", hi: "वीडियो कॉल के बाद ब्लैकमेल" },
  marketplace: { en: "Buying or selling fraud online", hi: "ऑनलाइन खरीद-बिक्री में धोखा" },
  loan_app: { en: "Loan app harassment", hi: "लोन ऐप से परेशान करना" },
  lottery: { en: "Fake lottery or prize", hi: "नकली लॉटरी या इनाम" },
  hacking: { en: "Account hacked", hi: "अकाउंट हैक हो गया" },
  fake_profile: { en: "Fake profile using my identity", hi: "मेरी पहचान से नकली प्रोफ़ाइल" },
  harassment: { en: "Online harassment or threats", hi: "ऑनलाइन परेशान करना या धमकी" },
  other: { en: "Online fraud", hi: "ऑनलाइन धोखाधड़ी" },
};

export interface QuickStart {
  id: string;
  category: Category;
  type: ScamType;
  label: { en: string; hi: string };
  story: { en: string; hi: string };
}

/** One-tap examples. Each fills the story so the flow starts at the read-back. */
export const QUICK_STARTS: QuickStart[] = [
  {
    id: "job",
    category: "money",
    type: "job",
    label: { en: "Fake job offer on Telegram", hi: "टेलीग्राम पर नकली नौकरी" },
    story: {
      en: "Telegram pe job ke liye 18000 PhonePe se bhej diye aaj subah rahul.k@ybl ko",
      hi: "Telegram pe job ke liye 18000 PhonePe se bhej diye aaj subah rahul.k@ybl ko",
    },
  },
  {
    id: "upi",
    category: "money",
    type: "upi_collect",
    label: { en: "UPI collect-request trap", hi: "UPI रिक्वेस्ट का जाल" },
    story: {
      en: "OLX buyer sent a request on Google Pay saying I will receive money, I entered my PIN and 12,500 got debited yesterday evening to olxbuyer.pay@okaxis",
      hi: "OLX वाले buyer ने Google Pay पर request भेजी, बोला पैसे मिलेंगे, मैंने PIN डाला और कल शाम 12500 कट गए olxbuyer.pay@okaxis को",
    },
  },
  {
    id: "arrest",
    category: "money",
    type: "digital_arrest",
    label: { en: "Fake police 'digital arrest' call", hi: "नकली पुलिस का डिजिटल अरेस्ट कॉल" },
    story: {
      en: "A man on a video call said he was CBI and my parcel had drugs, he kept me on call for 3 hours and I transferred 1.5 lakh by net banking today",
      hi: "Video call pe ek aadmi ne bola woh CBI se hai, mere parcel mein drugs hain, 3 ghante call pe rakha aur maine aaj dedh lakh net banking se bhej diye",
    },
  },
  {
    id: "video",
    category: "other",
    type: "sextortion",
    label: { en: "Blackmail after a video call", hi: "वीडियो कॉल के बाद ब्लैकमेल" },
    story: {
      en: "Someone on Instagram video called me, recorded it and now says he will make it viral, he is threatening me from @priya.x.official since yesterday",
      hi: "Instagram pe kisi ne video call kiya, record kar liya, ab bol raha hai viral kar dunga, kal se @priya.x.official se dhamki de raha hai",
    },
  },
];

export const OTHER_KINDS: { type: ScamType; label: { en: string; hi: string } }[] = [
  { type: "harassment", label: { en: "Harassment or threats", hi: "परेशान करना या धमकी" } },
  { type: "hacking", label: { en: "My account was hacked", hi: "मेरा अकाउंट हैक हुआ" } },
  { type: "fake_profile", label: { en: "Fake profile of me", hi: "मेरी नकली प्रोफ़ाइल" } },
  { type: "sextortion", label: { en: "Blackmail", hi: "ब्लैकमेल" } },
];

/** 3D art for each scam type (object-only renders in public/art3d). */
export const SCAM_ART: Partial<Record<ScamType, string>> = {
  job: "/art3d/scam-job.png",
  upi_collect: "/art3d/scam-upi.png",
  digital_arrest: "/art3d/scam-arrest.png",
  kyc: "/art3d/scam-kyc.png",
  customer_care: "/art3d/scam-care.png",
  investment: "/art3d/scam-invest.png",
  sextortion: "/art3d/scam-blackmail.png",
  loan_app: "/art3d/scam-loan.png",
  hacking: "/art3d/scam-hack.png",
};
