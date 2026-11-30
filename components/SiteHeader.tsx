"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Plus } from "lucide-react";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const isRespondentPage = pathname.startsWith("/s/");
  const isLoginPage = pathname === "/login";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (isRespondentPage || isLoginPage) {
    return (
      <header className="border-b border-[#E4E4E7] bg-[#FAFAF9]">
        <div
          className={`mx-auto flex items-center justify-between px-5 py-4 sm:px-6 ${
            isRespondentPage ? "max-w-[680px]" : "max-w-[1120px]"
          }`}
        >
          <div className="flex items-center gap-2.5 text-[#18181B]">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0F5C6E]" />
            <span className="text-sm font-semibold tracking-tight">
              NeedSurvey
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#52525B]">
            {isLoginPage ? "Portal Admin" : "Instrumen Penilaian"}
          </span>
        </div>
      </header>
    );
  }

  const navLinkClass = (active: boolean) =>
    `relative px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
      active ? "text-[#18181B]" : "text-[#52525B] hover:text-[#18181B]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#FAFAF9]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#18181B] transition-opacity duration-200 hover:opacity-80"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0F5C6E]" />
          <span className="text-[15px] font-semibold tracking-tight">
            NeedSurvey
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-1 sm:gap-2"
        >
          <Link href="/" className={navLinkClass(pathname === "/")}>
            Ringkasan
            {pathname === "/" && (
              <span className="absolute inset-x-3 -bottom-[15px] h-[2px] bg-[#0F5C6E]" />
            )}
          </Link>
          <Link
            href="/surveys"
            className={navLinkClass(
              pathname === "/surveys" || pathname.startsWith("/r/")
            )}
          >
            Daftar Survey
            {(pathname === "/surveys" || pathname.startsWith("/r/")) && (
              <span className="absolute inset-x-3 -bottom-[15px] h-[2px] bg-[#0F5C6E]" />
            )}
          </Link>
          <Link
            href="/create"
            className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#0B4654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C6E]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Survey Baru</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar dari portal admin"
            className="ml-1 inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2 text-xs font-medium text-[#52525B] transition-colors duration-200 hover:border-[#D4D4D8] hover:text-[#18181B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
