import { Suspense } from "react";
import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "NeedSurvey — Platform Riset & Asesmen Klinis",
  description:
    "Platform manajemen dan distribusi instrumen survey profesional dengan model Option Choice, Multiple Choice, dan Skala Persen (0–100%).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAFAF9] text-[#18181B]">
        <Suspense
          fallback={
            <header className="h-14 border-b border-[#E4E4E7] bg-[#FAFAF9]" />
          }
        >
          <SiteHeader />
        </Suspense>

        <main className="flex-1">{children}</main>

        <footer className="mt-24 border-t border-[#E4E4E7] bg-[#FAFAF9]">
          <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-[#52525B] sm:flex-row sm:px-8">
            <p>© 2026 NeedSurvey — Portal Riset &amp; Asesmen Terstruktur</p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
              Option Choice · Multiple Choice · Skala Persen
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
