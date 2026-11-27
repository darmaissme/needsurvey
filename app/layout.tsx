import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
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
  title: "NeedSurvey — Platform Riset & Manajemen Survey",
  description:
    "Platform manajemen survey profesional dengan model Pilihan Tunggal (Option Choice), Pilihan Ganda (Multiple Choice), dan Skala Persen (0–100%).",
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
        <Suspense
          fallback={
            <header className="h-16 border-b border-slate-200/80 bg-white/90" />
          }
        >
          <SiteHeader />
        </Suspense>

        <main className="flex-1">{children}</main>

        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
            <p>© 2026 NeedSurvey — Platform Riset &amp; Survey Profesional</p>
            <p>Option Choice • Multiple Choice • Skala Persen 0–100%</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
