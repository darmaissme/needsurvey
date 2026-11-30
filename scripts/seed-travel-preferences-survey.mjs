#!/usr/bin/env node

/**
 * Seeds "Travel & Destination Preferences — Survei Preferensi, Kebiasaan, dan Pengalaman Wisata"
 * (3 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-travel-preferences-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const TRAVEL_PREFERENCES_PAYLOAD = {
  title:
    "Travel & Destination Preferences — Survei Preferensi, Kebiasaan, dan Pengalaman Wisata",
  description:
    "Survei ini bertujuan mengetahui preferensi masyarakat dalam memilih destinasi wisata, kebiasaan bepergian, jenis tempat yang disukai, aktivitas selama liburan, serta pengalaman perjalanan. Jawablah berdasarkan pengalaman dan keinginan pribadi Anda.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Kebiasaan Traveling" },
    { id: "sec_b", title: "Bagian B — Aktivitas dan Gaya Liburan" },
    { id: "sec_c", title: "Bagian C — Destinasi dan Pengalaman" },
  ],
  questions: [
    // Bagian A — Kebiasaan Traveling
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Seberapa sering Anda melakukan perjalanan wisata atau liburan?",
      description:
        "Hitung perjalanan wisata untuk bersantai atau rekreasi, bukan perjalanan rutin untuk bekerja.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Beberapa kali dalam sebulan",
        "Sekali dalam sebulan",
        "Setiap 2–3 bulan",
        "Setiap 4–6 bulan",
        "Sekali dalam setahun",
        "Kurang dari sekali dalam setahun",
        "Sangat jarang atau belum pernah",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Jenis destinasi wisata apa yang paling Anda sukai?",
      description: "Anda boleh memilih lebih dari satu jenis destinasi.",
      required: true,
      allowOther: false,
      options: [
        "Pantai dan pulau",
        "Pegunungan dan perbukitan",
        "Hutan dan wisata alam",
        "Air terjun dan sungai",
        "Danau",
        "Kota besar dan wisata perkotaan",
        "Desa wisata",
        "Wisata budaya dan sejarah",
        "Wisata kuliner",
        "Taman hiburan dan rekreasi",
        "Wisata belanja",
        "Tempat wisata religi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Tempat seperti apa yang biasanya menjadi pilihan utama Anda ketika berlibur?",
      description:
        "Pilih karakteristik tempat wisata yang paling sesuai dengan selera Anda.",
      required: true,
      allowOther: false,
      options: [
        "Tempat yang tenang dan tidak ramai",
        "Tempat dengan pemandangan alam yang indah",
        "Tempat yang ramai dan penuh aktivitas",
        "Tempat yang populer dan sedang viral",
        "Tempat tersembunyi yang belum banyak dikunjungi",
        "Tempat dengan fasilitas lengkap",
        "Tempat yang memiliki banyak spot foto",
        "Tempat dengan pengalaman dan budaya lokal",
      ],
    },

    // Bagian B — Aktivitas dan Gaya Liburan
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt: "Apa 5 aktivitas yang paling Anda sukai ketika sedang traveling?",
      description:
        "Urutkan dari aktivitas yang paling Anda sukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Menikmati pemandangan alam",
        "Berenang atau bermain air",
        "Mendaki atau menjelajahi alam",
        "Berburu kuliner lokal",
        "Berfoto dan membuat konten",
        "Mengunjungi tempat bersejarah",
        "Berbelanja oleh-oleh",
        "Mengunjungi tempat hiburan",
        "Bersantai di hotel atau penginapan",
        "Mencoba aktivitas petualangan",
        "Mengenal budaya dan kehidupan masyarakat lokal",
        "Menikmati suasana malam",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Dengan siapa Anda paling suka melakukan perjalanan wisata?",
      description: "Pilih semua tipe teman perjalanan yang Anda sukai.",
      required: true,
      allowOther: false,
      options: [
        "Sendiri (solo traveling)",
        "Pasangan atau suami/istri",
        "Pacar",
        "Keluarga",
        "Teman dekat",
        "Kelompok atau komunitas",
        "Rekan kerja",
        "Tidak memiliki pilihan khusus",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Berapa lama durasi liburan yang paling Anda sukai?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Satu hari tanpa menginap",
        "2 hari 1 malam",
        "3 hari 2 malam",
        "4–5 hari",
        "6–7 hari",
        "Lebih dari satu minggu",
        "Tergantung destinasi dan tujuan perjalanan",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Berapa anggaran yang biasanya Anda siapkan untuk satu kali perjalanan wisata domestik?",
      description:
        "Perkirakan total pengeluaran pribadi untuk transportasi, penginapan, makanan, dan aktivitas wisata.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari Rp500.000",
        "Rp500.000–Rp1.000.000",
        "Rp1.000.001–Rp2.500.000",
        "Rp2.500.001–Rp5.000.000",
        "Rp5.000.001–Rp10.000.000",
        "Lebih dari Rp10.000.000",
        "Tidak memiliki anggaran tetap",
      ],
    },

    // Bagian C — Destinasi dan Pengalaman
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Apa 5 hal yang paling Anda pertimbangkan ketika memilih tempat wisata?",
      description:
        "Urutkan lima faktor paling penting ketika menentukan destinasi (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Keindahan pemandangan",
        "Biaya perjalanan",
        "Keamanan destinasi",
        "Kebersihan tempat",
        "Kemudahan akses transportasi",
        "Fasilitas dan kenyamanan",
        "Cuaca dan kondisi alam",
        "Keunikan pengalaman",
        "Popularitas destinasi",
        "Rekomendasi teman atau keluarga",
        "Ketersediaan penginapan",
        "Kesempatan mengambil foto yang bagus",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Destinasi wisata mana yang paling ingin Anda kunjungi dalam beberapa tahun mendatang?",
      description:
        "Pilih semua destinasi yang masuk dalam daftar impian perjalanan Anda.",
      required: true,
      allowOther: false,
      options: [
        "Bali",
        "Lombok",
        "Raja Ampat",
        "Labuan Bajo",
        "Yogyakarta",
        "Bandung",
        "Malang dan Batu",
        "Bromo",
        "Danau Toba",
        "Pulau Komodo",
        "Jepang",
        "Korea Selatan",
        "Thailand",
        "Singapura",
        "Swiss",
        "Paris",
        "Maladewa",
        "Destinasi lainnya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Pengalaman seperti apa yang paling ingin Anda dapatkan dari sebuah perjalanan wisata?",
      description:
        "Pilih semua pengalaman yang paling Anda harapkan dari traveling.",
      required: true,
      allowOther: false,
      options: [
        "Beristirahat dan menghilangkan stres",
        "Menikmati alam dan pemandangan indah",
        "Mendapatkan pengalaman baru",
        "Mengenal budaya dan tradisi berbeda",
        "Menghabiskan waktu berkualitas dengan orang terdekat",
        "Mencoba makanan khas daerah",
        "Mendapatkan pengalaman petualangan",
        "Mengunjungi tempat yang belum pernah didatangi",
        "Mendapatkan foto dan kenangan menarik",
        "Menikmati kemewahan dan kenyamanan",
        "Menemukan tempat yang tenang untuk menyendiri",
      ],
    },
  ],
};

async function main() {
  let cookieHeader = "";
  try {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: adminUsername,
        password: adminPassword,
      }),
    });
    const setCookie = loginRes.headers.get("set-cookie");
    if (setCookie) {
      cookieHeader = setCookie.split(";")[0];
    }
  } catch {
    // ignore
  }

  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(TRAVEL_PREFERENCES_PAYLOAD),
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
