#!/usr/bin/env node

/**
 * Seeds "Survei Kebiasaan Penggunaan Obat Umum pada Orang Dewasa"
 * (4 sections, 15 questions, 7 models) as DRAFT via POST /api/surveys.
 *
 * Usage:
 *   node scripts/seed-medication-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const MEDICATION_SURVEY_PAYLOAD = {
  title: "Survei Kebiasaan Penggunaan Obat Umum pada Orang Dewasa",
  description: [
    "Survei ini bertujuan memperoleh gambaran mengenai kebiasaan, pengetahuan, dan perilaku individu dalam menggunakan obat untuk menangani keluhan kesehatan sehari-hari.",
    "Aspek yang dieksplorasi meliputi frekuensi penggunaan obat, jenis obat yang digunakan, sumber informasi obat, kepatuhan terhadap aturan penggunaan, penyimpanan obat, serta kebiasaan dalam memperoleh obat.",
    "Survei ditujukan bagi individu berusia 18 tahun ke atas. Partisipasi bersifat sukarela. Tidak terdapat jawaban benar atau salah. Responden diharapkan menjawab sesuai kebiasaan dan pengalaman pribadi.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "BAGIAN A — PROFIL DAN KEBIASAAN PENGGUNAAN OBAT" },
    {
      id: "sec_b",
      title: "BAGIAN B — PENGETAHUAN DAN PERILAKU PENGGUNAAN OBAT",
    },
    {
      id: "sec_c",
      title: "BAGIAN C — KEPATUHAN DAN KEAMANAN PENGGUNAAN OBAT",
    },
    { id: "sec_d", title: "BAGIAN D — EVALUASI KEBIASAAN" },
  ],
  questions: [
    // BAGIAN A — PROFIL DAN KEBIASAAN PENGGUNAAN OBAT
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Berapa tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda menggunakan obat untuk mengatasi keluhan kesehatan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap hari",
        "Beberapa kali dalam seminggu",
        "Beberapa kali dalam sebulan",
        "Beberapa kali dalam setahun",
        "Jarang",
        "Tidak pernah",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Jenis obat apa yang paling sering Anda gunakan?",
      required: true,
      allowOther: false,
      options: [
        "Obat pereda nyeri atau demam",
        "Obat flu dan batuk",
        "Obat alergi",
        "Obat gangguan pencernaan",
        "Obat maag atau asam lambung",
        "Vitamin dan suplemen",
        "Obat luar seperti salep atau krim",
        "Obat resep dokter",
        "Obat lainnya",
        "Tidak pernah menggunakan obat",
      ],
    },
    {
      type: "binary_choice",
      sectionId: "sec_a",
      prompt: "Dalam 30 hari terakhir, apakah Anda menggunakan obat?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa banyak jenis obat yang biasanya Anda gunakan dalam satu waktu?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "1 jenis",
        "2 jenis",
        "3 jenis",
        "4 jenis",
        "Lebih dari 4 jenis",
        "Tidak pernah menggunakan obat",
      ],
    },

    // BAGIAN B — PENGETAHUAN DAN PERILAKU PENGGUNAAN OBAT
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa sering Anda membaca aturan pakai sebelum menggunakan obat?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa baik pemahaman Anda mengenai dosis obat yang digunakan?",
      description:
        "1 — Sangat tidak memahami · 2 — Tidak memahami · 3 — Cukup memahami · 4 — Memahami · 5 — Sangat memahami",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak memahami",
      maxLabel: "Sangat memahami",
    },
    {
      type: "percentage_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa yakin Anda bahwa penggunaan obat yang Anda lakukan sudah sesuai aturan?",
      required: true,
      minLabel: "0% — Sama sekali tidak yakin",
      maxLabel: "100% — Sangat yakin",
      step: 5,
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Apa yang biasanya menjadi dasar Anda memilih obat?",
      required: true,
      allowOther: false,
      options: [
        "Rekomendasi dokter",
        "Rekomendasi apoteker",
        "Rekomendasi tenaga kesehatan lainnya",
        "Pengalaman menggunakan obat sebelumnya",
        "Saran keluarga atau teman",
        "Informasi dari internet",
        "Iklan atau media sosial",
        "Membaca informasi pada kemasan obat",
      ],
    },
    {
      type: "binary_choice",
      sectionId: "sec_b",
      prompt:
        "Apakah Anda pernah menggunakan obat tanpa berkonsultasi terlebih dahulu dengan dokter atau apoteker?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },

    // BAGIAN C — KEPATUHAN DAN KEAMANAN PENGGUNAAN OBAT
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa sering Anda mengikuti dosis yang tercantum pada kemasan atau resep?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apa yang biasanya Anda lakukan ketika lupa menggunakan obat sesuai jadwal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Menggunakan obat segera setelah ingat sesuai petunjuk",
        "Menunggu jadwal penggunaan berikutnya",
        "Menggandakan dosis berikutnya",
        "Menghentikan penggunaan obat",
        "Bertanya kepada dokter atau apoteker",
        "Tidak pernah mengalami kondisi tersebut",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Di mana biasanya Anda menyimpan obat?",
      required: true,
      allowOther: false,
      options: [
        "Lemari obat khusus",
        "Lemari kamar",
        "Laci meja",
        "Kulkas sesuai petunjuk penyimpanan",
        "Tas atau dompet",
        "Dekat tempat tidur",
        "Tempat lainnya",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa sering Anda memeriksa tanggal kedaluwarsa sebelum menggunakan obat?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },

    // BAGIAN D — EVALUASI KEBIASAAN
    {
      type: "percentage_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa besar pemahaman Anda mengenai risiko efek samping dan interaksi obat?",
      required: true,
      minLabel: "0% — Tidak memahami sama sekali",
      maxLabel: "100% — Sangat memahami",
      step: 5,
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(MEDICATION_SURVEY_PAYLOAD),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Gagal membuat survey:", data);
    process.exit(1);
  }
  console.log(
    JSON.stringify(
      {
        id: data.survey.id,
        title: data.survey.title,
        status: data.survey.status,
        sections: data.survey.sections?.length ?? 0,
        questions: data.survey.questions.length,
        previewUrl: `${baseUrl}/s/${data.survey.id}?preview=1&token=${data.survey.adminToken}`,
        publicUrl: `${baseUrl}${data.sharePath}`,
        resultsUrl: `${baseUrl}${data.resultsPath}`,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
