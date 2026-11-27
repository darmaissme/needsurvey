"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";

export default function SiteHeader() {
  const pathname = usePathname();
  const isRespondentPage = pathname.startsWith("/s/");

  if (isRespondentPage) {
    return (
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <ClipboardList className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">NeedSurvey</span>
          </div>
          <span className="text-xs font-medium text-slate-400">
            Formulir Survey Resmi
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = (active: boolean) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold text-slate-900 hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ClipboardList className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">NeedSurvey</span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2.5">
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
            className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Survey</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
