# UI sources

## Lucide icons
- Source: https://lucide.dev (package `lucide-react`)
- Retrieved: 2026-11-29
- License: ISC
- Added with: `npm i lucide-react`
- Local use: icons across `src/components`

## Geist, Geist Mono and Noto Sans Devanagari
- Source: Google Fonts via `next/font/google` (Geist by Vercel; Noto Sans Devanagari by Google)
- Retrieved: 2026-11-29
- License: SIL Open Font License 1.1
- Local use: `src/app/layout.tsx`, self-hosted at build time by Next.js

## 3D icons
- Source: generated for this project with OpenAI image generation through Codex CLI, 2026-11-29
- Prompt rule: one object each, no people, hands or animals, no text or emblems
- Files: `public/art3d/` (mic, shield, receipt, radar, document, phone, book, seal, coins, and one icon per scam type: `scam-*.png`)
- Changes: resized to 512 px

## Sample receipt
- `public/sample-receipt.svg`: drawn for this project. A generic UPI layout, labelled as a sample, with no bank or app branding.

## Motion graphics
- Voice ribbons, radar sweep, journey path, stamp and live waveform are hand-written SVG and CSS in `src/components/motion.tsx` and `src/components/journey.tsx`. No third-party animation library.
