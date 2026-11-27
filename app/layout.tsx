import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NeedSurvey — Buat & Bagikan Survey Publik dengan Mudah",
  description:
    "Aplikasi web survey modern dengan model Pilihan Tunggal (Option Choice), Pilihan Ganda (Multiple Choice), dan Skala Persen (0–100%). Bagikan lewat URL dan pantau hasilnya secara real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-semibold text-slate-900 hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <ClipboardList className="h-5 w-5" />
              </span>
              <span className="text-lg tracking-tight">NeedSurvey</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
              <Link
                href="/"
                className="rounded-lg px-3 py-1.5 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Buat Survey
              </Link>
              <Link
                href="/#survey-saya"
                className="rounded-lg px-3 py-1.5 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Survey Saya
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
            <p>NeedSurvey — Survey Publik (Option Choice, Multiple Choice &amp; Skala Persen)</p>
            <p>Siap deploy ke Vercel</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
