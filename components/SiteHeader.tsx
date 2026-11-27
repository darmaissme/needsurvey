"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";

export default function SiteHeader() {
  const pathname = usePathname();
  const isRespondentPage = pathname.startsWith("/s/");

  if (isRespondentPage) {
    return (
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 text-[#0F172A]">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-900 bg-[#0F172A] text-white">
              <ClipboardList className="h-4 w-4" />
            </span>
            <span className="font-formal text-xl font-semibold tracking-tight">
              NeedSurvey
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-600">
            Formulir Survey Resmi
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
      active
        ? "bg-slate-100 text-[#0F172A]"
        : "text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#0F172A] transition-opacity duration-200 hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F172A] text-white">
            <ClipboardList className="h-4 w-4" />
          </span>
          <span className="font-formal text-xl font-semibold tracking-tight">
            NeedSurvey
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-1 sm:gap-2"
        >
          <Link href="/" className={navLinkClass(pathname === "/")}>
            Beranda
          </Link>
          <Link
            href="/surveys"
            className={navLinkClass(
              pathname === "/surveys" || pathname.startsWith("/r/")
            )}
          >
            Daftar Survey
          </Link>
          <Link
            href="/create"
            className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-[#0369A1] px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Survey</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
