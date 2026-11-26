import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: "TruthLens – AI Fake News Detection Agent",
  description: "Check headlines, articles and links against the web before you share them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <header className="border-b border-line bg-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-serif text-xl font-semibold">TruthLens</Link>
            <div className="flex gap-5 text-sm font-medium">
              <Link href="/analyze" className="hover:text-lens">Analyze</Link>
              <Link href="/history" className="hover:text-lens">History</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-10 text-xs text-slate-500">
          TruthLens gives an evidence-based estimate, not a final ruling. Always read the sources yourself.
        </footer>
      </body>
    </html>
  );
}
