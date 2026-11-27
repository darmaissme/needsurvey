import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 sm:py-20">
      {/* Swiss Editorial 12-Column Hero */}
      <section className="grid gap-10 border-b border-[#E4E4E7] pb-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F5C6E]">
            Portal Riset &amp; Asesmen Terstruktur
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#18181B] sm:text-[42px] sm:leading-[1.12]">
            Instrumen pengumpulan data yang tenang, presisi, dan mudah
            dianalisis.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-[#52525B]">
            Dirancang khusus bagi tim riset dan perusahaan survey untuk menyusun
            kuesioner terstandarisasi, mendistribusikannya melalui tautan khusus
            responden tanpa registrasi, dan meninjau hasil statistik secara
            langsung.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-md bg-[#0F5C6E] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#0B4654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C6E]"
            >
              Susun Survey Baru <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/surveys"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
            >
              Buka Daftar Survey
            </Link>
          </div>
        </div>

        {/* Right Specification Column */}
        <aside className="flex flex-col justify-end border-t border-[#E4E4E7] pt-6 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#52525B]">
            Standar Operasional
          </p>
          <dl className="mt-4 divide-y divide-[#E4E4E7] text-sm">
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#52525B]">Model Pertanyaan</dt>
              <dd className="font-mono text-xs font-medium text-[#18181B]">
                12 Format Standar
              </dd>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#52525B]">Akses Responden</dt>
              <dd className="font-mono text-xs font-medium text-[#18181B]">
                URL Langsung · Anonim
              </dd>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#52525B]">Format Laporan</dt>
              <dd className="font-mono text-xs font-medium text-[#18181B]">
                Statistik · CSV · Excel · PDF
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* Section 2: Swiss Typographic Index of Question Models (No Heavy Cards) */}
      <section className="border-b border-[#E4E4E7] py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F5C6E]">
              01 · Metodologi
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
              Tiga format pengukuran utama
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
              Setiap instrumen dirancang untuk meminimalkan bias jawaban dan
              menjaga konsistensi pengolahan data.
            </p>
          </div>

          <div className="divide-y divide-[#E4E4E7] lg:col-span-8">
            <div className="grid gap-2 pb-6 sm:grid-cols-12 sm:gap-6">
              <span className="font-mono text-xs font-medium text-[#52525B] sm:col-span-2">
                ITEM 01
              </span>
              <div className="sm:col-span-10">
                <h3 className="text-base font-semibold text-[#18181B]">
                  Option Choice (Pilihan Tunggal)
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#52525B]">
                  Untuk klasifikasi dan pertanyaan deterministik yang hanya
                  memungkinkan satu jawaban. Proporsi dihitung tepat terhadap
                  total responden yang menjawab.
                </p>
              </div>
            </div>

            <div className="grid gap-2 py-6 sm:grid-cols-12 sm:gap-6">
              <span className="font-mono text-xs font-medium text-[#52525B] sm:col-span-2">
                ITEM 02
              </span>
              <div className="sm:col-span-10">
                <h3 className="text-base font-semibold text-[#18181B]">
                  Multiple Choice (Pilihan Ganda)
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#52525B]">
                  Memungkinkan responden menandai beberapa faktor atau indikator
                  sekaligus dengan pelaporan frekuensi dan persentase per
                  responden.
                </p>
              </div>
            </div>

            <div className="grid gap-2 pt-6 sm:grid-cols-12 sm:gap-6">
              <span className="font-mono text-xs font-medium text-[#52525B] sm:col-span-2">
                ITEM 03
              </span>
              <div className="sm:col-span-10">
                <h3 className="text-base font-semibold text-[#18181B]">
                  Skala Persen (0% – 100%)
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#52525B]">
                  Pengukuran kuantitatif tanpa bias nilai awal, menghasilkan
                  statistik rata-rata, median, rentang minimum–maksimum, serta
                  distribusi kuintil otomatis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Operational Workflow */}
      <section className="pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F5C6E]">
              02 · Alur Kerja
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
              Dari penyusunan hingga laporan hasil
            </h2>
          </div>
          <Link
            href="/surveys"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#0F5C6E] transition-colors duration-200 hover:text-[#0B4654]"
          >
            Lihat repositori survey <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-8 border-t border-[#E4E4E7] pt-8 md:grid-cols-3">
          <div>
            <span className="font-mono text-xs font-medium text-[#0F5C6E]">
              TAHAP 01
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#18181B]">
              Rancang &amp; Pratinjau
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
              Susun pertanyaan, tentukan item wajib, dan periksa tampilan
              responden melalui mode pratinjau sebelum publikasi.
            </p>
          </div>

          <div>
            <span className="font-mono text-xs font-medium text-[#0F5C6E]">
              TAHAP 02
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#18181B]">
              Sebarkan Tautan Khusus
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
              Responden membuka formulir yang bebas distraksi tanpa menu
              internal, lengkap dengan indikator progres pengisian.
            </p>
          </div>

          <div>
            <span className="font-mono text-xs font-medium text-[#0F5C6E]">
              TAHAP 03
            </span>
            <h3 className="mt-2 text-base font-semibold text-[#18181B]">
              Analisis &amp; Ekspor Data
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
              Tinjau ringkasan statistik per pertanyaan, periksa tabel data
              responden, dan unduh file CSV siap olah kapan saja.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
