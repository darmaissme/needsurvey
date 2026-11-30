#!/usr/bin/env node

/**
 * Seeds "Survei Kebiasaan Konsumsi Minuman Manis, Kopi, Teh, dan Minuman Kemasan pada Orang Dewasa"
 * (4 sections, 20 questions, 7 models) as DRAFT via POST /api/surveys.
 *
 * Usage:
 *   node scripts/seed-beverage-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const BEVERAGE_SURVEY_PAYLOAD = {
  title:
    "Survei Kebiasaan Konsumsi Minuman Manis, Kopi, Teh, dan Minuman Kemasan pada Orang Dewasa",
  description: [
    "Survei ini bertujuan memperoleh gambaran mengenai kebiasaan konsumsi minuman sehari-hari pada individu dewasa, khususnya minuman manis, kopi, teh, serta minuman dalam kemasan.",
    "Aspek yang dieksplorasi meliputi frekuensi konsumsi, jenis minuman yang dipilih, jumlah konsumsi, preferensi tingkat kemanisan, kebiasaan menambahkan gula atau pemanis, serta kesadaran terhadap kandungan gula dan kafein.",
    "Survei ditujukan bagi individu berusia 18 tahun ke atas. Partisipasi bersifat sukarela. Tidak terdapat jawaban benar atau salah. Responden diharapkan menjawab sesuai kebiasaan konsumsi sehari-hari.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "BAGIAN A — PROFIL DAN KEBIASAAN MINUM" },
    { id: "sec_b", title: "BAGIAN B — KEBIASAAN KONSUMSI MINUMAN MANIS" },
    { id: "sec_c", title: "BAGIAN C — KEBIASAAN KONSUMSI KOPI DAN TEH" },
    { id: "sec_d", title: "BAGIAN D — MINUMAN KEMASAN DAN KESADARAN KONSUMSI" },
  ],
  questions: [
    // BAGIAN A — PROFIL DAN KEBIASAAN MINUM
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Berapa tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      type: "likert_scale",
      sectionId: "sec_a",
      prompt: "Seberapa sering Anda mengonsumsi minuman selain air putih?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "1–2 kali seminggu",
        "3–5 kali seminggu",
        "Setiap hari",
        "Beberapa kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Jenis minuman apa yang biasa Anda konsumsi?",
      required: true,
      allowOther: false,
      options: [
        "Air putih",
        "Kopi",
        "Teh",
        "Minuman bersoda",
        "Minuman kemasan siap minum",
        "Minuman energi",
        "Minuman isotonik",
        "Jus buah",
        "Susu atau minuman berbasis susu",
        "Minuman boba atau milk tea",
        "Minuman sirup",
        "Minuman tradisional manis",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa perkiraan jumlah gelas minuman selain air putih yang Anda konsumsi dalam sehari?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "1 gelas",
        "2 gelas",
        "3 gelas",
        "4–5 gelas",
        "Lebih dari 5 gelas",
      ],
    },

    // BAGIAN B — KEBIASAAN KONSUMSI MINUMAN MANIS
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda mengonsumsi minuman manis?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah",
        "Kurang dari sekali seminggu",
        "1–2 kali seminggu",
        "3–5 kali seminggu",
        "Setiap hari",
        "Beberapa kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Minuman manis apa yang paling sering Anda konsumsi?",
      required: true,
      allowOther: true,
      options: [
        "Teh manis",
        "Kopi susu dengan gula",
        "Minuman bersoda",
        "Jus dengan tambahan gula",
        "Sirup",
        "Boba atau milk tea",
        "Minuman cokelat",
        "Minuman rasa buah",
        "Minuman kemasan manis",
        "Minuman energi",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa tinggi tingkat kemanisan minuman yang biasanya Anda pilih?",
      description:
        "1 — Tidak manis · 2 — Sedikit manis · 3 — Manis sedang · 4 — Manis · 5 — Sangat manis",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Tidak manis",
      maxLabel: "Sangat manis",
    },
    {
      type: "percentage_scale",
      sectionId: "sec_b",
      prompt:
        "Berapa perkiraan persentase minuman yang Anda konsumsi sehari-hari mengandung gula tambahan?",
      required: true,
      minLabel: "0%",
      maxLabel: "100%",
      step: 5,
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Apa alasan utama Anda mengonsumsi minuman manis?",
      required: true,
      displayMode: "radio",
      allowOther: true,
      options: [
        "Menyukai rasanya",
        "Menghilangkan rasa haus",
        "Menambah energi",
        "Menemani aktivitas atau pekerjaan",
        "Menemani waktu makan",
        "Kebiasaan sehari-hari",
        "Pengaruh lingkungan atau teman",
        "Mudah ditemukan dan dibeli",
      ],
    },

    // BAGIAN C — KEBIASAAN KONSUMSI KOPI DAN TEH
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt: "Seberapa sering Anda mengonsumsi kopi?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah",
        "Kurang dari sekali seminggu",
        "1–2 kali seminggu",
        "3–5 kali seminggu",
        "Setiap hari",
        "Beberapa kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Jenis kopi apa yang paling sering Anda konsumsi?",
      required: true,
      allowOther: false,
      options: [
        "Kopi hitam tanpa gula",
        "Kopi hitam dengan gula",
        "Kopi susu",
        "Kopi instan sachet",
        "Cappuccino",
        "Latte",
        "Americano",
        "Cold brew",
        "Kopi kemasan siap minum",
        "Kopi lainnya",
        "Tidak mengonsumsi kopi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Kapan biasanya Anda mengonsumsi kopi?",
      required: true,
      allowOther: false,
      options: [
        "Pagi setelah bangun tidur",
        "Pagi setelah sarapan",
        "Menjelang siang",
        "Siang hari",
        "Sore hari",
        "Malam hari",
        "Tidak memiliki waktu tertentu",
        "Tidak mengonsumsi kopi",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt: "Seberapa sering Anda mengonsumsi teh?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah",
        "Kurang dari sekali seminggu",
        "1–2 kali seminggu",
        "3–5 kali seminggu",
        "Setiap hari",
        "Beberapa kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Jenis teh apa yang paling sering Anda konsumsi?",
      required: true,
      allowOther: false,
      options: [
        "Teh tawar",
        "Teh manis",
        "Teh hijau",
        "Teh hitam",
        "Teh melati",
        "Teh herbal",
        "Teh susu",
        "Teh lemon",
        "Teh kemasan siap minum",
        "Bubble tea atau milk tea",
        "Tidak mengonsumsi teh",
      ],
    },

    // BAGIAN D — MINUMAN KEMASAN DAN KESADARAN KONSUMSI
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt: "Seberapa sering Anda membeli minuman dalam kemasan?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "1–2 kali seminggu",
        "3–5 kali seminggu",
        "Setiap hari",
        "Beberapa kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt: "Minuman kemasan apa yang paling sering Anda beli?",
      required: true,
      allowOther: false,
      options: [
        "Air mineral",
        "Teh kemasan",
        "Kopi kemasan",
        "Minuman bersoda",
        "Minuman rasa buah",
        "Minuman susu",
        "Minuman energi",
        "Minuman isotonik",
        "Minuman vitamin",
        "Minuman lainnya",
        "Tidak pernah membeli minuman kemasan",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa sering Anda membaca informasi kandungan gula pada label minuman sebelum membeli?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa baik pemahaman Anda mengenai kandungan gula dalam minuman kemasan?",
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
      sectionId: "sec_d",
      prompt:
        "Seberapa besar kesadaran Anda terhadap jumlah konsumsi gula dari minuman sehari-hari?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },
    {
      type: "binary_choice",
      sectionId: "sec_d",
      prompt:
        "Apakah Anda pernah mengurangi konsumsi minuman manis karena alasan kesehatan?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(BEVERAGE_SURVEY_PAYLOAD),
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
