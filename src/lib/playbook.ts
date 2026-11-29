import type { ScamType } from "./types";

// The Scam Playbook: a curated library of how each fraud works, the signs,
// and what to do in the first hour. The report flow uses it to tell the
// citizen what to do next, and Scam Radar uses it to explain a warning.

type T = { en: string; hi: string };

export interface Play {
  type: ScamType;
  how: T;
  flags: T[];
  firstHour: T[];
  truth: T;
}

export const PLAYBOOK: Play[] = [
  {
    type: "job",
    how: { en: "You are offered easy money for liking videos or rating hotels. The first tasks pay a little. Then you are asked to 'deposit' to unlock bigger tasks, and the money never comes back.", hi: "वीडियो लाइक या होटल रेटिंग के बदले आसान कमाई का ऑफ़र। पहले थोड़ा पैसा मिलता है, फिर बड़े टास्क के लिए 'जमा' करवाया जाता है और पैसा वापस नहीं आता।" },
    flags: [
      { en: "A stranger messages you on Telegram or WhatsApp about part-time work", hi: "टेलीग्राम या व्हाट्सएप पर कोई अजनबी पार्ट-टाइम काम का मैसेज करता है" },
      { en: "You are asked to pay before you can earn", hi: "कमाने से पहले पैसे भरने को कहा जाता है" },
      { en: "The 'earnings' only show inside their app or group", hi: "'कमाई' सिर्फ़ उनके ऐप या ग्रुप में दिखती है" },
    ],
    firstHour: [
      { en: "Stop paying, even if they say one more deposit will release your money", hi: "और पैसे मत भेजिए, चाहे वे कहें कि एक बार और भरने पर पूरा पैसा मिल जाएगा" },
      { en: "Call 1930 and report with the UPI IDs you paid", hi: "1930 पर कॉल करें और जिन UPI ID पर पैसे भेजे, वो बताएं" },
      { en: "Screenshot the chat and the group before they delete it", hi: "चैट और ग्रुप का स्क्रीनशॉट लें, इससे पहले कि वे डिलीट करें" },
    ],
    truth: { en: "A real employer never asks you to pay to get work.", hi: "असली नौकरी देने वाला काम देने के लिए पैसे नहीं मांगता।" },
  },
  {
    type: "upi_collect",
    how: { en: "A 'buyer' sends a collect request or a QR code and says you will receive money. Entering your UPI PIN sends money out of your account.", hi: "कोई 'खरीदार' रिक्वेस्ट या QR कोड भेजकर कहता है कि पैसे मिलेंगे। UPI PIN डालते ही पैसा आपके खाते से चला जाता है।" },
    flags: [
      { en: "You are asked to scan a QR or enter your PIN to receive money", hi: "पैसे पाने के लिए QR स्कैन करने या PIN डालने को कहा जाता है" },
      { en: "The buyer agrees to your price without seeing the item", hi: "खरीदार सामान देखे बिना ही दाम मान लेता है" },
      { en: "They hurry you and call again and again", hi: "वे जल्दबाज़ी करते हैं और बार-बार कॉल करते हैं" },
    ],
    firstHour: [
      { en: "Call 1930 at once; the bank can try to hold the money while it is still close", hi: "तुरंत 1930 पर कॉल करें; पैसा पास में हो तो बैंक उसे रोकने की कोशिश कर सकता है" },
      { en: "Note the UTR number from your payment app", hi: "अपने पेमेंट ऐप से UTR नंबर नोट करें" },
      { en: "Report the request in your UPI app so the ID is flagged", hi: "अपने UPI ऐप में उस रिक्वेस्ट की शिकायत करें ताकि ID फ़्लैग हो" },
    ],
    truth: { en: "You never need your UPI PIN to receive money.", hi: "पैसे पाने के लिए कभी UPI PIN की ज़रूरत नहीं होती।" },
  },
  {
    type: "digital_arrest",
    how: { en: "Callers pose as CBI, police, customs or courier staff. They say a parcel or account in your name is linked to crime, keep you on a video call for hours, and demand money to 'clear' your name.", hi: "कॉल करने वाले खुद को CBI, पुलिस, कस्टम या कूरियर का बताते हैं। कहते हैं आपके नाम का पार्सल या खाता अपराध से जुड़ा है, घंटों वीडियो कॉल पर रखते हैं और नाम 'साफ़' करने के लिए पैसे मांगते हैं।" },
    flags: [
      { en: "You are told not to disconnect or tell anyone", hi: "कहा जाता है कि कॉल मत काटिए और किसी को मत बताइए" },
      { en: "Uniforms, fake ID cards or a fake police station on video", hi: "वीडियो पर वर्दी, नकली ID कार्ड या नकली थाना" },
      { en: "They ask you to move money to a 'safe' or 'RBI' account", hi: "पैसे 'सुरक्षित' या 'RBI' खाते में भेजने को कहते हैं" },
    ],
    firstHour: [
      { en: "Hang up. Tell a family member", hi: "कॉल काटिए। परिवार में किसी को बताइए" },
      { en: "Call 1930 with the account details you paid to", hi: "जिस खाते में पैसे भेजे उसकी जानकारी के साथ 1930 पर कॉल करें" },
      { en: "Report the number on Sanchar Saathi (Chakshu)", hi: "उस नंबर की शिकायत संचार साथी (चक्षु) पर करें" },
    ],
    truth: { en: "There is no 'digital arrest' in Indian law. Police do not arrest anyone over a video call.", hi: "भारतीय कानून में 'डिजिटल अरेस्ट' नाम की कोई चीज़ नहीं है। पुलिस वीडियो कॉल पर किसी को गिरफ़्तार नहीं करती।" },
  },
  {
    type: "kyc",
    how: { en: "A message or call says your bank account, SIM or PAN will be blocked unless you update KYC through a link or a screen-sharing app.", hi: "मैसेज या कॉल आता है कि KYC अपडेट नहीं की तो बैंक खाता, सिम या PAN बंद हो जाएगा। फिर लिंक या स्क्रीन-शेयर ऐप से जानकारी ली जाती है।" },
    flags: [
      { en: "A deadline of hours, not days", hi: "दिनों की नहीं, घंटों की समय-सीमा" },
      { en: "A link that is not your bank's own website", hi: "ऐसा लिंक जो आपके बैंक की असली वेबसाइट नहीं है" },
      { en: "They ask for an OTP or ask you to install an app", hi: "OTP मांगते हैं या कोई ऐप इंस्टॉल करवाते हैं" },
    ],
    firstHour: [
      { en: "Call your bank from the number on your card and block the account or card", hi: "कार्ड पर लिखे नंबर से बैंक को कॉल करके खाता या कार्ड ब्लॉक करवाएं" },
      { en: "Uninstall any screen-sharing app they made you install", hi: "जो स्क्रीन-शेयर ऐप उन्होंने इंस्टॉल करवाया, उसे हटा दें" },
      { en: "Call 1930 and report", hi: "1930 पर कॉल करके शिकायत करें" },
    ],
    truth: { en: "Banks never ask for an OTP, PIN or password on a call.", hi: "बैंक कभी कॉल पर OTP, PIN या पासवर्ड नहीं मांगता।" },
  },
  {
    type: "customer_care",
    how: { en: "You search online for a helpline, find a fake number, and the 'agent' talks you into a refund that actually takes money from you.", hi: "आप ऑनलाइन हेल्पलाइन खोजते हैं, नकली नंबर मिलता है, और 'एजेंट' रिफ़ंड के नाम पर आपसे ही पैसे ले लेता है।" },
    flags: [
      { en: "The number came from a search result or a comment, not the official app", hi: "नंबर सर्च या कमेंट से मिला, ऑफ़िशियल ऐप से नहीं" },
      { en: "To get a refund you are asked to pay or enter a PIN", hi: "रिफ़ंड के लिए पैसे भरने या PIN डालने को कहा जाता है" },
      { en: "They ask you to install AnyDesk or a similar app", hi: "AnyDesk जैसा ऐप इंस्टॉल करने को कहते हैं" },
    ],
    firstHour: [
      { en: "Call 1930 and give the UTR of each payment", hi: "1930 पर कॉल करें और हर पेमेंट का UTR बताएं" },
      { en: "Remove any remote-access app", hi: "रिमोट-एक्सेस ऐप हटा दें" },
      { en: "Use only the help section inside the official app", hi: "सिर्फ़ ऑफ़िशियल ऐप के अंदर हेल्प सेक्शन का इस्तेमाल करें" },
    ],
    truth: { en: "A refund never needs you to send money or enter a PIN.", hi: "रिफ़ंड के लिए कभी पैसे भेजने या PIN डालने की ज़रूरत नहीं होती।" },
  },
  {
    type: "investment",
    how: { en: "A group or app shows huge 'profits' on stocks, IPOs or crypto. Small withdrawals work at first. When you put in more, withdrawals stop and fees appear.", hi: "कोई ग्रुप या ऐप शेयर, IPO या क्रिप्टो में भारी 'मुनाफ़ा' दिखाता है। पहले थोड़ा निकल जाता है, फिर बड़ी रकम डालने पर निकासी रुक जाती है और फ़ीस मांगी जाती है।" },
    flags: [
      { en: "Guaranteed or doubled returns", hi: "पक्का या दोगुना रिटर्न" },
      { en: "An app that is not from a SEBI-registered broker", hi: "ऐसा ऐप जो SEBI-रजिस्टर्ड ब्रोकर का नहीं है" },
      { en: "You must pay a 'tax' to withdraw", hi: "पैसा निकालने के लिए 'टैक्स' भरना पड़ता है" },
    ],
    firstHour: [
      { en: "Do not pay any withdrawal fee", hi: "निकासी के लिए कोई फ़ीस मत भरिए" },
      { en: "Call 1930 with every account you paid into", hi: "जिन खातों में पैसे भेजे, सबकी जानकारी के साथ 1930 पर कॉल करें" },
      { en: "Save the app name, group name and chat", hi: "ऐप का नाम, ग्रुप का नाम और चैट सेव करें" },
    ],
    truth: { en: "No real investment can guarantee you a fixed high return.", hi: "कोई असली निवेश पक्का ऊँचा रिटर्न नहीं दे सकता।" },
  },
  {
    type: "sextortion",
    how: { en: "A stranger video-calls you, records the screen, and threatens to send the clip to your contacts unless you pay. Paying usually leads to more demands.", hi: "कोई अजनबी वीडियो कॉल करता है, स्क्रीन रिकॉर्ड करता है और पैसे न देने पर क्लिप आपके कॉन्टैक्ट्स को भेजने की धमकी देता है। पैसे देने पर मांग और बढ़ती है।" },
    flags: [
      { en: "A video call from an unknown profile", hi: "अनजान प्रोफ़ाइल से वीडियो कॉल" },
      { en: "Threats to post or send a video", hi: "वीडियो फैलाने या भेजने की धमकी" },
      { en: "A deadline to pay", hi: "पैसे भरने की समय-सीमा" },
    ],
    firstHour: [
      { en: "Do not pay. Stop replying, but do not delete the chat", hi: "पैसे मत दीजिए। जवाब देना बंद करें, लेकिन चैट डिलीट न करें" },
      { en: "Report the profile on the platform and on cybercrime.gov.in", hi: "उस प्रोफ़ाइल की शिकायत प्लेटफ़ॉर्म पर और cybercrime.gov.in पर करें" },
      { en: "Tell one person you trust. You did nothing wrong", hi: "किसी भरोसेमंद व्यक्ति को बताइए। आपने कुछ गलत नहीं किया" },
    ],
    truth: { en: "Paying rarely stops it. Reporting does more.", hi: "पैसे देने से यह शायद ही रुकता है। शिकायत करना ज़्यादा असरदार है।" },
  },
  {
    type: "loan_app",
    how: { en: "An instant-loan app takes your contacts and photos, charges hidden fees, then harasses you and your contacts for repayment.", hi: "इंस्टेंट लोन ऐप आपके कॉन्टैक्ट्स और फ़ोटो ले लेता है, छिपी फ़ीस काटता है, फिर आपको और आपके कॉन्टैक्ट्स को परेशान करता है।" },
    flags: [
      { en: "The app asks for access to contacts and gallery", hi: "ऐप कॉन्टैक्ट्स और गैलरी की अनुमति मांगता है" },
      { en: "You received far less than the loan amount", hi: "लोन की रकम से बहुत कम पैसा मिला" },
      { en: "Abusive calls to your family or friends", hi: "परिवार या दोस्तों को गाली-गलौज वाले कॉल" },
    ],
    firstHour: [
      { en: "Check whether the lender is registered with RBI", hi: "देखें कि लोन देने वाला RBI में रजिस्टर्ड है या नहीं" },
      { en: "Save the threatening messages and call recordings", hi: "धमकी वाले मैसेज और कॉल रिकॉर्डिंग सेव करें" },
      { en: "Report on cybercrime.gov.in and uninstall the app", hi: "cybercrime.gov.in पर शिकायत करें और ऐप हटा दें" },
    ],
    truth: { en: "Recovery agents are not allowed to threaten or shame you.", hi: "रिकवरी एजेंट को आपको धमकाने या बदनाम करने की इजाज़त नहीं है।" },
  },
  {
    type: "hacking",
    how: { en: "Someone gets your password or OTP and takes over your WhatsApp, email or social account, then messages your contacts for money.", hi: "कोई आपका पासवर्ड या OTP लेकर आपका व्हाट्सएप, ईमेल या सोशल अकाउंट ले लेता है, फिर आपके कॉन्टैक्ट्स से पैसे मांगता है।" },
    flags: [
      { en: "You were logged out suddenly", hi: "अचानक लॉग-आउट हो गए" },
      { en: "Friends get money requests from 'you'", hi: "दोस्तों को 'आपकी' तरफ़ से पैसे की मांग जाती है" },
      { en: "You shared a six-digit code with someone", hi: "आपने किसी को छह अंकों का कोड बताया" },
    ],
    firstHour: [
      { en: "Recover the account and turn on two-step verification", hi: "अकाउंट वापस लें और टू-स्टेप वेरिफ़िकेशन चालू करें" },
      { en: "Tell your contacts not to send money", hi: "अपने कॉन्टैक्ट्स को बताइए कि पैसे न भेजें" },
      { en: "Report on cybercrime.gov.in", hi: "cybercrime.gov.in पर शिकायत करें" },
    ],
    truth: { en: "No real company needs the code sent to your phone.", hi: "किसी असली कंपनी को आपके फ़ोन पर आया कोड नहीं चाहिए।" },
  },
];

export function playFor(type: ScamType | undefined): Play | undefined {
  return PLAYBOOK.find((p) => p.type === type);
}
