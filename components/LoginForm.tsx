"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Lock } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/surveys";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Gagal masuk ke portal admin.");
        return;
      }
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/surveys";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="admin-username"
          className="block text-sm font-medium text-[#18181B]"
        >
          Username
        </label>
        <input
          id="admin-username"
          type="text"
          required
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="admin"
          className="mt-1.5 w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-[#18181B]"
        >
          Kata Sandi
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mt-1.5 w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0F5C6E] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#0B4654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C6E] disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        {submitting ? "Memverifikasi..." : "Masuk ke Portal Admin"}
      </button>
    </form>
  );
}
