# Extraction benchmark

Rule-based extractor only (the path that works with no AI key). 49 hand-labelled sentences, 154 labelled fields. "Today" is fixed at 29 Nov 2026 so relative dates are reproducible.

These are typed transcripts, not audio, so they measure fact extraction, not speech recognition. The sentences and labels were written by the developer, so this is a regression check, not an independent evaluation. With an OpenAI key the model's reading is laid over these rules, and the citizen confirms every fact by voice before it is saved.

**Overall: 149 / 154 fields correct (97%).**

| Field | Correct | Accuracy |
| --- | --- | --- |
| amount | 43 / 44 | 98% |
| app | 28 / 28 | 100% |
| platform | 25 / 26 | 96% |
| handle | 6 / 6 | 100% |
| date | 15 / 15 | 100% |
| scamType | 32 / 35 | 91% |

| Group | Sentences | Correct fields | Accuracy |
| --- | --- | --- | --- |
| Hinglish | 15 | 53 / 53 | 100% |
| English | 10 | 33 / 34 | 97% |
| Hindi (Devanagari) | 8 | 24 / 25 | 96% |
| Regional languages | 9 | 21 / 24 | 88% |
| Speech-to-text style | 7 | 18 / 18 | 100% |

## Misses

| Group | Field | Expected | Got | Sentence |
| --- | --- | --- | --- | --- |
| English | amount | 7800 | 25 | A fake customer care number for my airline refund took 7,800 via Google Pay on 25 Nov |
| Hindi (Devanagari) | scamType | digital_arrest | harassment | पुलिस बनकर वीडियो कॉल पर धमकी दी और डेढ़ लाख ले लिए |
| Regional languages | platform | Telegram | not found | டெலிகிராம்ல வேலைக்காக 18000 ரூபாய் PhonePe மூலமா அனுப்பினேன் |
| Regional languages | scamType | job | not found | டெலிகிராம்ல வேலைக்காக 18000 ரூபாய் PhonePe மூலமா அனுப்பினேன் |
| Regional languages | scamType | upi_collect | marketplace | OLX buyer request পাঠাল, PIN দিলাম, 12500 কেটে গেল |

Reproduce with `npm run bench`.
