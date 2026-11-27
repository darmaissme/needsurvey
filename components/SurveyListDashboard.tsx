"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

interface SurveyListItem {
  id: string;
  adminToken: string;
  title: string;
  description: string;
  status: "draft" | "active" | "closed";
  questionCount: number;
  responseCount: number;
  createdAt: string;
}

export default function SurveyListDashboard() {
  const [surveys, setSurveys] = useState<SurveyListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadSurveys = useCallback(async () => {
    try {
      const res = await fetch("/api/surveys?all=1", { cache: "no-store" });
      const data = (await res.json()) as { surveys?: SurveyListItem[] };
      return Array.isArray(data.surveys) ? data.surveys : [];
    } catch {
      return [];
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    const items = await loadSurveys();
    setSurveys(items);
    setLoading(false);
  }, [loadSurveys]);

  useEffect(() => {
    let active = true;
    void loadSurveys().then((items) => {
      if (!active) return;
      setSurveys(items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadSurveys]);

  async function copyShareLink(id: string) {
    const url = `${window.location.origin}/s/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // ignore
    }
  }

  async function handleToggleStatus(item: SurveyListItem) {
    const nextStatus: "active" | "closed" =
      item.status === "active" ? "closed" : "active";
    setTogglingId(item.id);
    try {
      const res = await fetch(
        `/api/surveys/${encodeURIComponent(item.id)}?token=${encodeURIComponent(item.adminToken)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (res.ok) {
        setSurveys((prev) =>
          prev.map((s) =>
            s.id === item.id ? { ...s, status: nextStatus } : s
          )
        );
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(item: SurveyListItem) {
    const ok = window.confirm(
      `Hapus instrumen "${item.title}" beserta seluruh ${item.responseCount} jawaban responden? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!ok) return;

    setDeletingId(item.id);
    try {
      const res = await fetch(
        `/api/surveys/${encodeURIComponent(item.id)}?token=${encodeURIComponent(item.adminToken)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setSurveys((prev) => prev.filter((s) => s.id !== item.id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = query
    ? surveys.filter(
        (s) =>
          s.title.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query) ||
          s.id.toLowerCase().includes(query)
      )
    : surveys;

  const totalResponses = surveys.reduce((sum, s) => sum + s.responseCount, 0);

  return (
    <div className="space-y-8">
      {/* Clinical Metric Strip (Hairline-divided, No Heavy Cards) */}
      <div className="grid gap-6 border-b border-[#E4E4E7] pb-6 sm:grid-cols-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
            Instrumen Aktif
          </p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
            {surveys.length}
          </p>
        </div>
        <div className="sm:border-l sm:border-[#E4E4E7] sm:pl-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
            Total Responden Tercatat
          </p>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
            {totalResponses}
          </p>
        </div>
        <div className="flex items-end sm:justify-end">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#0B4654]"
          >
            <Plus className="h-3.5 w-3.5" /> Susun Survey Baru
          </Link>
        </div>
      </div>

      {/* Search & Refresh Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, deskripsi, atau kode..."
            aria-label="Cari survey"
            className="w-full rounded-md border border-[#D4D4D8] bg-white py-2 pl-9 pr-3.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
          />
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </button>
      </div>

      {/* Swiss Editorial Index List */}
      {loading && surveys.length === 0 ? (
        <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="flex items-center justify-between gap-4 py-5"
            >
              <div className="space-y-2 flex-1">
                <div className="h-3 w-20 animate-pulse rounded-xs bg-[#E4E4E7]" />
                <div className="h-4 w-1/2 animate-pulse rounded-xs bg-[#E4E4E7]" />
              </div>
              <div className="h-8 w-40 animate-pulse rounded-sm bg-[#F4F4F2]" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border border-[#E4E4E7] bg-white px-6 py-12 text-center">
          <p className="text-sm text-[#52525B]">
            {surveys.length === 0
              ? "Belum ada instrumen survey yang dipublikasikan."
              : "Tidak ada survey yang cocok dengan kata kunci pencarian."}
          </p>
          {surveys.length === 0 && (
            <Link
              href="/create"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#0B4654]"
            >
              <Plus className="h-3.5 w-3.5" /> Buat Survey Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="border-t border-[#E4E4E7]">
          {/* Desktop Column Header */}
          <div className="hidden grid-cols-12 gap-4 border-b border-[#E4E4E7] py-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#52525B] md:grid">
            <div className="col-span-2">Kode</div>
            <div className="col-span-4">Instrumen</div>
            <div className="col-span-2">Responden</div>
            <div className="col-span-4 text-right">Distribusi &amp; Laporan</div>
          </div>

          <ul className="divide-y divide-[#E4E4E7] border-b border-[#E4E4E7]">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-1 items-center gap-4 py-5 transition-colors duration-150 hover:bg-white/70 md:grid-cols-12"
              >
                <div className="flex items-center justify-between md:col-span-2 md:block">
                  <span className="font-mono text-xs font-medium text-[#0F5C6E]">
                    {item.id}
                  </span>
                  <span className="font-mono text-[11px] text-[#52525B] md:mt-0.5 md:block">
                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="md:col-span-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-[#18181B]">
                      {item.title}
                    </h2>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${
                        item.status === "draft"
                          ? "bg-[#FFFBEB] text-[#92400E]"
                          : item.status === "closed"
                            ? "bg-[#F4F4F2] text-[#52525B]"
                            : "bg-[#F0FDF4] text-[#166534]"
                      }`}
                    >
                      {item.status === "draft"
                        ? "Draft"
                        : item.status === "closed"
                          ? "Ditutup"
                          : "Aktif"}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-[#52525B] line-clamp-1">
                      {item.description}
                    </p>
                  )}
                  <p className="mt-1 font-mono text-[11px] text-[#52525B]">
                    {item.questionCount} pertanyaan
                  </p>
                </div>

                <div className="md:col-span-2">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#18181B]">
                    {item.responseCount}
                  </span>
                  <span className="ml-1.5 text-xs text-[#52525B]">responden</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:col-span-4 md:justify-end">
                  <button
                    type="button"
                    onClick={() => copyShareLink(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#166534]" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Salin URL
                      </>
                    )}
                  </button>
                  <Link
                    href={
                      item.status === "draft"
                        ? `/s/${item.id}?preview=1&token=${item.adminToken}`
                        : `/s/${item.id}`
                    }
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52525B] transition-colors duration-200 hover:border-[#D4D4D8] hover:text-[#18181B]"
                  >
                    {item.status === "draft" ? "Pratinjau" : "Formulir"}{" "}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/r/${item.id}?token=${item.adminToken}`}
                    className="inline-flex items-center gap-1 rounded-md bg-[#18181B] px-3 py-1.5 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#27272A]"
                  >
                    Hasil
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    disabled={togglingId === item.id}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-200 disabled:opacity-40 ${
                      item.status === "draft"
                        ? "border-[#0F5C6E] bg-[#F0F9FA] text-[#0F5C6E] hover:bg-[#0F5C6E] hover:text-white"
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#D4D4D8] hover:text-[#18181B]"
                    }`}
                  >
                    {item.status === "draft"
                      ? "Terbitkan"
                      : item.status === "closed"
                        ? "Buka"
                        : "Tutup"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                    aria-label={`Hapus survey ${item.title}`}
                    className="rounded-md p-1.5 text-[#71717A] transition-colors duration-200 hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
