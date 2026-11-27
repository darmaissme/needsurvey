#!/usr/bin/env node

/**
 * Seeds the exact 5-section, 30-question Personal Hygiene survey as DRAFT
 * via the existing POST /api/surveys endpoint.
 *
 * Usage:
 *   node scripts/seed-hygiene-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const HYGIENE_SURVEY_PAYLOAD = {
  title:
    "Survei Kebiasaan Kebersihan Diri dan Perilaku Higiene Personal pada Orang Dewasa",
  description: [
    "Survei ini bertujuan untuk memperoleh gambaran mengenai kebiasaan, perilaku, dan konsistensi individu dalam menjaga kebersihan diri sehari-hari.",
    "Aspek yang dieksplorasi meliputi kebiasaan mandi, perawatan kebersihan gigi dan mulut, penggunaan serta penggantian pakaian, kebersihan tangan, perawatan tubuh, dan faktor-faktor yang memengaruhi penerapan higiene personal.",
    "Survei ini ditujukan bagi individu berusia 18 tahun ke atas. Partisipasi bersifat sukarela dan seluruh jawaban diharapkan mencerminkan kebiasaan sehari-hari responden.",
    "Tidak terdapat jawaban benar atau salah. Responden diharapkan menjawab berdasarkan kebiasaan aktual, bukan berdasarkan kebiasaan yang dianggap ideal.",
    "Data yang dikumpulkan ditujukan untuk analisis deskriptif mengenai perilaku kebersihan diri. Mohon tidak mencantumkan informasi identitas pribadi pada jawaban tertulis.",
    "Dengan melanjutkan pengisian, responden menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    {
      id: "sec_a",
      title: "BAGIAN A — PROFIL DAN KEBIASAAN UMUM",
    },
    {
      id: "sec_b",
      title: "BAGIAN B — KEBIASAAN MANDI DAN KEBERSIHAN TUBUH",
    },
    {
      id: "sec_c",
      title: "BAGIAN C — KEBERSIHAN GIGI DAN MULUT",
    },
    {
      id: "sec_d",
      title: "BAGIAN D — KEBERSIHAN PAKAIAN DAN PERLENGKAPAN PRIBADI",
    },
    {
      id: "sec_e",
      title: "BAGIAN E — KEBIASAAN PENDUKUNG DAN EVALUASI",
    },
  ],
  questions: [
    // BAGIAN A — PROFIL DAN KEBIASAAN UMUM
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Berapa usia Anda?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "18–20 tahun",
        "21–25 tahun",
        "26–30 tahun",
        "31–40 tahun",
        "41–50 tahun",
        "Di atas 50 tahun",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana aktivitas sehari-hari Anda?",
      required: true,
      displayMode: "radio",
      allowOther: true,
      options: [
        "Sebagian besar bekerja di dalam ruangan",
        "Sebagian besar bekerja di luar ruangan",
        "Lebih banyak melakukan aktivitas fisik",
        "Lebih banyak duduk atau bekerja di depan komputer",
        "Mahasiswa atau pelajar",
        "Tidak bekerja saat ini",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_a",
      prompt:
        "Bagaimana Anda menilai kebersihan diri Anda secara keseluruhan?",
      required: true,
      allowNA: false,
      options: ["Sangat kurang", "Kurang", "Cukup", "Baik", "Sangat baik"],
    },
    {
      type: "likert_scale",
      sectionId: "sec_a",
      prompt: "Seberapa konsisten Anda menjaga kebersihan diri setiap hari?",
      required: true,
      allowNA: false,
      options: [
        "Tidak pernah konsisten",
        "Jarang konsisten",
        "Kadang-kadang konsisten",
        "Sering konsisten",
        "Selalu konsisten",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Aspek kebersihan diri apa yang paling Anda prioritaskan?",
      description: "Pilih maksimal 3 pilihan.",
      required: true,
      maxSelect: 3,
      allowOther: false,
      options: [
        "Kebersihan tubuh dan kulit",
        "Kebersihan rambut",
        "Kebersihan gigi dan mulut",
        "Kebersihan tangan",
        "Kebersihan pakaian",
        "Kebersihan area pribadi",
        "Kebersihan kuku",
        "Kebersihan kaki",
      ],
    },

    // BAGIAN B — KEBIASAAN MANDI DAN KEBERSIHAN TUBUH
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Dalam sehari, berapa kali biasanya Anda mandi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak setiap hari",
        "1 kali sehari",
        "2 kali sehari",
        "3 kali sehari",
        "Lebih dari 3 kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Kapan biasanya Anda mandi?",
      required: true,
      allowOther: false,
      options: [
        "Pagi hari",
        "Siang hari",
        "Sore hari",
        "Malam hari",
        "Sebelum tidur",
        "Setelah beraktivitas atau berkeringat",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Berapa lama rata-rata waktu yang Anda habiskan untuk sekali mandi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari 5 menit",
        "5–10 menit",
        "11–15 menit",
        "16–20 menit",
        "Lebih dari 20 menit",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Apakah Anda menggunakan sabun saat mandi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Selalu", "Sering", "Kadang-kadang", "Jarang", "Tidak pernah"],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Area tubuh mana yang secara khusus Anda perhatikan saat mandi?",
      description: "Pilih maksimal 8 pilihan.",
      required: true,
      maxSelect: 8,
      allowOther: false,
      options: [
        "Wajah",
        "Leher",
        "Ketiak",
        "Dada dan punggung",
        "Perut",
        "Tangan dan lengan",
        "Kaki",
        "Area lipatan kulit",
        "Area genital eksternal",
        "Area bokong",
        "Seluruh tubuh secara merata",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Produk apa yang biasanya Anda gunakan untuk menjaga kebersihan tubuh?",
      required: true,
      allowOther: false,
      options: [
        "Sabun mandi",
        "Sabun antibakteri",
        "Body wash",
        "Sampo",
        "Kondisioner",
        "Deodoran",
        "Body lotion",
        "Produk pembersih khusus lainnya",
        "Tidak menggunakan produk tambahan",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Apa yang biasanya Anda lakukan setelah berkeringat banyak?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Langsung mandi",
        "Membersihkan tubuh dengan air",
        "Mengelap tubuh dan mengganti pakaian",
        "Menggunakan tisu atau produk pembersih",
        "Tidak melakukan tindakan khusus",
        "Tergantung situasi",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa sering Anda membersihkan tubuh setelah melakukan aktivitas fisik atau olahraga?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Setelah mandi, bagaimana biasanya Anda mengeringkan tubuh?",
      required: true,
      displayMode: "radio",
      allowOther: true,
      options: [
        "Menggunakan handuk pribadi",
        "Menggunakan handuk bersama",
        "Membiarkan tubuh kering dengan sendirinya",
        "Menggunakan kombinasi handuk dan pengering alami",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda mengganti atau mencuci handuk mandi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap hari",
        "Setiap 2–3 hari",
        "Setiap 4–7 hari",
        "Lebih dari 1 minggu",
        "Tidak memiliki jadwal tetap",
      ],
    },

    // BAGIAN C — KEBERSIHAN GIGI DAN MULUT
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Dalam sehari, berapa kali Anda biasanya menyikat gigi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak setiap hari",
        "1 kali sehari",
        "2 kali sehari",
        "3 kali sehari",
        "Lebih dari 3 kali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Kapan biasanya Anda menyikat gigi?",
      required: true,
      allowOther: false,
      options: [
        "Setelah bangun tidur",
        "Setelah sarapan",
        "Setelah makan siang",
        "Setelah makan malam",
        "Sebelum tidur",
        "Setelah mengonsumsi makanan tertentu",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Berapa lama biasanya Anda menyikat gigi dalam satu kali kegiatan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari 1 menit",
        "1–2 menit",
        "3–4 menit",
        "Lebih dari 4 menit",
        "Tidak mengetahui durasinya",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Apakah Anda menggunakan pasta gigi ketika menyikat gigi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Selalu", "Sering", "Kadang-kadang", "Jarang", "Tidak pernah"],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Selain sikat gigi dan pasta gigi, produk apa yang Anda gunakan untuk menjaga kebersihan mulut?",
      required: true,
      allowOther: false,
      options: [
        "Obat kumur",
        "Benang gigi (dental floss)",
        "Pembersih lidah",
        "Interdental brush",
        "Produk pembersih gigi lainnya",
        "Tidak menggunakan produk tambahan",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Seberapa sering Anda mengganti sikat gigi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap bulan",
        "Setiap 2–3 bulan",
        "Setiap 4–6 bulan",
        "Lebih dari 6 bulan",
        "Ketika bulu sikat mulai rusak",
        "Tidak memiliki jadwal tetap",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Seberapa sering Anda melakukan pemeriksaan gigi ke dokter gigi?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap 6 bulan",
        "Setiap 1 tahun",
        "Lebih dari 1 tahun sekali",
        "Hanya ketika mengalami keluhan",
        "Belum pernah melakukan pemeriksaan",
      ],
    },

    // BAGIAN D — KEBERSIHAN PAKAIAN DAN PERLENGKAPAN PRIBADI
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt: "Berapa kali biasanya Anda mengganti pakaian dalam sehari?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak setiap hari",
        "1 kali sehari",
        "2 kali sehari",
        "3 kali sehari",
        "Lebih dari 3 kali sehari",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt:
        "Seberapa sering Anda menggunakan kembali pakaian yang sudah pernah dipakai sebelum dicuci?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt: "Seberapa sering Anda mengganti pakaian dalam?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Lebih dari 1 kali sehari",
        "1 kali sehari",
        "Setiap 2 hari",
        "Setiap 3 hari atau lebih",
        "Tidak memiliki jadwal tetap",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt: "Seberapa sering Anda mencuci pakaian?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap hari",
        "Setiap 2 hari",
        "Setiap 3–4 hari",
        "Sekali seminggu",
        "Lebih dari 1 minggu",
        "Tergantung jumlah pakaian kotor",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Hal apa yang biasanya Anda lakukan untuk menjaga kebersihan pakaian?",
      required: true,
      allowOther: false,
      options: [
        "Memisahkan pakaian kotor dan bersih",
        "Mencuci pakaian secara teratur",
        "Mengeringkan pakaian sampai benar-benar kering",
        "Menyimpan pakaian di tempat bersih dan kering",
        "Mengganti pakaian setelah berkeringat",
        "Memisahkan pakaian dalam dari pakaian lainnya",
        "Menyetrika pakaian",
        "Tidak memiliki kebiasaan khusus",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt:
        "Seberapa sering Anda mengganti atau mencuci sprei dan sarung bantal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap minggu",
        "Setiap 2 minggu",
        "Setiap 3–4 minggu",
        "Lebih dari 1 bulan",
        "Tidak memiliki jadwal tetap",
      ],
    },

    // BAGIAN E — KEBIASAAN PENDUKUNG DAN EVALUASI
    {
      type: "multiple_choice",
      sectionId: "sec_e",
      prompt:
        "Apa yang paling sering menghambat Anda dalam menjaga kebersihan diri?",
      description: "Pilih maksimal 3 pilihan.",
      required: true,
      maxSelect: 3,
      allowOther: true,
      options: [
        "Keterbatasan waktu",
        "Kelelahan",
        "Aktivitas yang padat",
        "Keterbatasan fasilitas air",
        "Keterbatasan biaya",
        "Kurangnya motivasi",
        "Kondisi lingkungan",
        "Lupa atau tidak terbiasa",
        "Tidak mengalami hambatan",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_e",
      prompt:
        "Secara keseluruhan, bagaimana Anda menilai kebiasaan kebersihan diri Anda saat ini?",
      required: true,
      allowNA: false,
      options: ["Sangat buruk", "Buruk", "Cukup", "Baik", "Sangat baik"],
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(HYGIENE_SURVEY_PAYLOAD),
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
