"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

interface SurveyListItem {
  id: string;
  adminToken: string;
  title: string;
  description: string;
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

  async function handleDelete(item: SurveyListItem) {
    const ok = window.confirm(
      `Hapus survey "${item.title}" beserta seluruh ${item.responseCount} jawaban responden? Tindakan ini tidak dapat dibatalkan.`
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
    <div className="space-y-6">
      {/* KPI Bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Survey</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <ClipboardList className="h-5 w-5 text-indigo-600" />
            {surveys.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Total Responden Masuk
          </p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Users className="h-5 w-5 text-emerald-600" />
            {totalResponses}
          </p>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500">Aksi Cepat</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Buat kuesioner baru
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> Buat Survey
          </Link>
        </div>
      </div>

      {/* Search & Refresh Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau kode survey..."
            aria-label="Cari survey"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </button>
      </div>

      {/* List */}
      {loading && surveys.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Memuat daftar survey...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            {surveys.length === 0
              ? "Belum ada survey yang dibuat."
              : "Tidak ada survey yang cocok dengan pencarian Anda."}
          </p>
          {surveys.length === 0 && (
            <Link
              href="/create"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> Buat Survey Pertama
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900 line-clamp-2">
                    {item.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                    aria-label={`Hapus survey ${item.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.description && (
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                    {item.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                    {item.responseCount} responden
                  </span>
                  <span>• {item.questionCount} pertanyaan</span>
                  <span>
                    •{" "}
                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => copyShareLink(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> URL
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Salin Link Responden
                    </>
                  )}
                </button>
                <Link
                  href={`/s/${item.id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Buka <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/r/${item.id}?token=${item.adminToken}`}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Hasil Survey
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
