import { Suspense } from "react";
import type { Metadata } from "next";
import { EB_Garamond, IBM_Plex_Mono, Lato } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const ebGaramond = EB_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const lato = Lato({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "NeedSurvey — Lembaga Riset & Manajemen Survey",
  description:
    "Platform manajemen dan distribusi survey profesional dengan model Option Choice, Multiple Choice, dan Skala Persen (0–100%).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${ebGaramond.variable} ${lato.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#020617]">
        <Suspense
          fallback={
            <header className="h-16 border-b border-slate-200 bg-white" />
          }
        >
          <SiteHeader />
        </Suspense>

        <main className="flex-1">{children}</main>

        <footer className="mt-20 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:px-6">
            <p className="font-medium text-slate-700">
              © 2026 NeedSurvey — Portal Riset &amp; Distribusi Survey
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              Option Choice · Multiple Choice · Skala Persen
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
