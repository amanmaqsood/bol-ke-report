import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, JetBrains_Mono } from "next/font/google";
import { AppProvider } from "@/components/app-provider";
import { Shell } from "@/components/shell";
import "./globals.css";

const anek = Anek_Devanagari({ subsets: ["latin", "devanagari"], variable: "--font-anek", display: "swap" });
const jb = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jb", display: "swap", weight: ["400", "600"] });

export const metadata: Metadata = {
  title: { default: "Bol Ke Report: report cyber fraud by speaking", template: "%s · Bol Ke Report" },
  description:
    "Tell what happened in Hindi, English or Hinglish. Bol Ke Report reads back the facts, lets you correct them by voice, and prepares the cyber fraud complaint. Independent prototype.",
  applicationName: "Bol Ke Report",
  openGraph: { images: ["/art/hero.jpg"] },
};

export const viewport: Viewport = { themeColor: "#0e1a33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${jb.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
