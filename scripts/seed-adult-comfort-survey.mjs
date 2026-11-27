#!/usr/bin/env node

/**
 * Seeds the revised 4-section, 25-question, 8-model adult survey as DRAFT
 * via the existing POST /api/surveys endpoint.
 *
 * Usage:
 *   node scripts/seed-adult-comfort-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const ADULT_COMFORT_SURVEY_PAYLOAD = {
  title:
    "Survei Pengalaman, Persepsi, dan Aspek Kenyamanan dalam Aktivitas Seksual Anal pada Orang Dewasa",
  description: [
    "Survei ini bertujuan memperoleh gambaran mengenai pengalaman, persepsi, tingkat kenyamanan, serta preferensi individu dewasa terkait aktivitas seksual anal.",
    "Aspek yang dieksplorasi meliputi riwayat pengalaman, ketertarikan, sensasi yang dirasakan, faktor yang berkaitan dengan kenyamanan, persiapan, serta preferensi individu.",
    "Survei ini ditujukan bagi individu berusia 18 tahun ke atas. Partisipasi bersifat sukarela. Tidak terdapat jawaban benar atau salah. Responden diharapkan menjawab berdasarkan pengalaman atau persepsi pribadi masing-masing.",
    "Informasi yang dikumpulkan digunakan untuk analisis deskriptif. Mohon tidak mencantumkan informasi identitas pribadi pada jawaban tertulis.",
    "Dengan melanjutkan pengisian, responden menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "BAGIAN A — PENGALAMAN DAN KETERTARIKAN" },
    { id: "sec_b", title: "BAGIAN B — SENSASI DAN KENIKMATAN" },
    { id: "sec_c", title: "BAGIAN C — PERSIAPAN DAN KENYAMANAN" },
    { id: "sec_d", title: "BAGIAN D — POSISI DAN PREFERENSI" },
  ],
  questions: [
    // BAGIAN A — PENGALAMAN DAN KETERTARIKAN
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Berapa tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      type: "binary_choice",
      sectionId: "sec_a",
      prompt: "Apakah Anda pernah melakukan seks anal?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Siapa yang pertama kali mengusulkan seks anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Diri sendiri",
        "Pasangan",
        "Dibicarakan bersama",
        "Terjadi spontan",
        "Tidak ingat",
        "Belum pernah",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Apa alasan Anda mencoba atau tertarik mencoba seks anal?",
      description: "Pilih minimal 3 pilihan.",
      required: true,
      minSelect: 3,
      allowOther: true,
      options: [
        "Rasa penasaran",
        "Ingin merasakan sensasi berbeda",
        "Fantasi seksual pribadi",
        "Ingin mengeksplorasi batas kenikmatan",
        "Tertarik karena dianggap tabu atau menantang",
        "Pengaruh pornografi atau media",
        "Ingin mencoba variasi posisi",
        "Ingin menggabungkannya dengan stimulasi klitoris",
        "Pernah mengalami sensasi nikmat sebelumnya",
        "Terjadi secara spontan",
        "Belum pernah",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Sebelum mencoba, bagaimana perasaan Anda?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat takut",
        "Cukup takut",
        "Ragu-ragu",
        "Biasa saja",
        "Penasaran",
        "Sangat tertarik",
        "Belum pernah",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_a",
      prompt: "Seberapa tertarik Anda mencoba atau mengulang seks anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Tidak tertarik",
        "Kurang tertarik",
        "Netral",
        "Tertarik",
        "Sangat tertarik",
      ],
    },

    // BAGIAN B — SENSASI DAN KENIKMATAN
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt: "Saat pertama kali mencoba, bagaimana sensasi yang Anda rasakan?",
      description:
        "1 — Sangat tidak nyaman · 2 — Tidak nyaman · 3 — Biasa saja · 4 — Nyaman · 5 — Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
      allowNA: true,
      naLabel: "Belum pernah",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Saat ini, sensasi seks anal yang paling sering Anda rasakan?",
      description: "Pilih minimal 4, maksimal 6 pilihan.",
      required: true,
      minSelect: 4,
      maxSelect: 6,
      allowOther: false,
      options: [
        "Selalu sakit",
        "Kadang sakit",
        "Perih atau terbakar",
        "Terasa penuh",
        "Terasa kencang",
        "Kadang nikmat",
        "Sering nikmat",
        "Sangat nikmat",
        "Tidak terlalu terasa",
        "Menyenangkan jika dilakukan perlahan",
        "Belum pernah",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda menikmati seks anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Tidak pernah",
        "Jarang",
        "Kadang-kadang",
        "Sering",
        "Hampir selalu",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda mengalami rasa sakit?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      // 4 pilihan (Ya, Tidak, Tidak pernah merasa sakit, Belum pernah) -> Single Choice agar seluruh 4 opsi terjaga
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Apakah rasa sakit berkurang setelah beberapa kali mencoba?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Ya", "Tidak", "Tidak pernah merasa sakit", "Belum pernah"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt: "Seberapa nyaman Anda dengan sensasi terasa penuh?",
      description:
        "1 — Sangat tidak nyaman · 2 — Tidak nyaman · 3 — Netral · 4 — Nyaman · 5 — Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
      allowNA: true,
      naLabel: "Belum pernah",
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt: "Seberapa nyaman Anda dengan sensasi terasa kencang?",
      description:
        "1 — Sangat tidak nyaman · 2 — Tidak nyaman · 3 — Netral · 4 — Nyaman · 5 — Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
      allowNA: true,
      naLabel: "Belum pernah",
    },
    {
      type: "percentage_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa besar perubahan kenyamanan yang Anda rasakan setelah beberapa kali mencoba?",
      required: true,
      minLabel: "0% — Tidak ada peningkatan kenyamanan",
      maxLabel: "100% — Peningkatan kenyamanan sangat besar",
      step: 5,
      allowNA: true,
      naLabel: "Belum pernah",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Pada situasi apa Anda merasa nyaman dan menikmati seks anal?",
      required: true,
      allowOther: true,
      options: [
        "Saat dilakukan perlahan",
        "Saat menggunakan banyak pelumas",
        "Saat mendapat stimulasi klitoris",
        "Saat menerima sentuhan atau belaian",
        "Saat menggunakan posisi tertentu",
        "Saat dapat mengatur ritme sendiri",
        "Saat pasangan mengatur ritme",
        "Saat dilakukan dalam durasi singkat",
        "Saat dilakukan dalam durasi lebih lama",
        "Saat menonton film atau pornografi",
        "Saat menggunakan mainan seks",
        "Tidak pernah merasa nyaman atau menikmatinya",
        "Belum pernah",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Apa faktor yang paling membantu membuat seks anal terasa nyaman?",
      description: "Pilih maksimal 6 pilihan.",
      required: true,
      maxSelect: 6,
      allowOther: false,
      options: [
        "Pemanasan",
        "Pelumas",
        "Dilakukan perlahan",
        "Ritme stabil",
        "Komunikasi",
        "Posisi tertentu",
        "Ukuran pasangan",
        "Berhenti ketika terasa sakit",
        "Stimulasi klitoris",
        "Belum pernah",
      ],
    },

    // BAGIAN C — PERSIAPAN DAN KENYAMANAN
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt: "Seberapa penting pemanasan sebelum melakukan seks anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Tidak penting",
        "Kurang penting",
        "Cukup penting",
        "Penting",
        "Sangat penting",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_c",
      prompt: "Seberapa penting penggunaan pelumas?",
      required: true,
      minLabel: "0% — Tidak penting",
      maxLabel: "100% — Sangat penting",
      step: 5,
      allowNA: true,
      naLabel: "Belum pernah",
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Jenis pelumas yang pernah digunakan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Berbahan dasar air",
        "Berbahan dasar silikon",
        "Berbahan dasar minyak",
        "Tidak menggunakan pelumas",
        "Tidak tahu",
        "Belum pernah",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt: "Seberapa penting penetrasi dilakukan secara perlahan?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Tidak penting",
        "Kurang penting",
        "Cukup penting",
        "Penting",
        "Sangat penting",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt: "Seberapa mudah Anda meminta berhenti jika terasa sakit?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: ["Sangat sulit", "Sulit", "Netral", "Mudah", "Sangat mudah"],
    },

    // BAGIAN D — POSISI DAN PREFERENSI
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt: "Posisi yang pernah atau ingin Anda coba?",
      description: "Pilih minimal 1, maksimal 6 pilihan.",
      required: true,
      minSelect: 1,
      maxSelect: 6,
      allowOther: true,
      options: [
        "Saya berada di bawah",
        "Saya berada di atas",
        "Menyamping",
        "Dari belakang",
        "Berlutut",
        "Berbaring",
        "Berdiri",
        "Menggunakan bantal sebagai penyangga",
        "Belum pernah",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_d",
      prompt: "Urutkan posisi dari yang paling disukai.",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Saya berada di atas",
        "Menyamping",
        "Dari belakang",
        "Berbaring",
        "Berlutut",
        "Berdiri",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt: "Anda lebih menyukai penetrasi anal yang seperti apa?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat perlahan",
        "Perlahan lalu meningkat",
        "Ritmenya stabil",
        "Lebih cepat",
        "Berubah-ubah",
        "Belum pernah",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt: "Secara keseluruhan, bagaimana penilaian Anda terhadap seks anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah",
      options: [
        "Sangat negatif",
        "Negatif",
        "Netral",
        "Positif",
        "Sangat positif",
        "Tidak ingin menjawab",
      ],
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ADULT_COMFORT_SURVEY_PAYLOAD),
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
