#!/usr/bin/env node

/**
 * Seeds "Survei Pengalaman, Persepsi, dan Preferensi Perempuan terhadap Aktivitas Seksual Anal"
 * (5 sections, 50 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-women-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const WOMEN_SURVEY_PAYLOAD = {
  title:
    "Survei Pengalaman, Persepsi, dan Preferensi Perempuan terhadap Aktivitas Seksual Anal",
  description:
    "Survei ini bertujuan mengetahui pengalaman, persepsi, tingkat kenyamanan, preferensi, serta faktor psikologis yang berkaitan dengan aktivitas seksual anal pada perempuan dewasa. Survei bersifat sukarela dan ditujukan untuk responden berusia minimal 18 tahun. Tidak ada jawaban benar atau salah. Jawablah sesuai pengalaman dan pendapat pribadi Anda.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Profil dan Pengalaman" },
    { id: "sec_b", title: "Bagian B — Sensasi, Kenyamanan, dan Kenikmatan" },
    { id: "sec_c", title: "Bagian C — Perbandingan dan Preferensi" },
    { id: "sec_d", title: "Bagian D — Komunikasi, Batasan, dan Kesiapan" },
    { id: "sec_e", title: "Bagian E — Kebiasaan, Psikologi, dan Evaluasi" },
  ],
  questions: [
    // Bagian A — Profil dan Pengalaman
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Kapan tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      type: "short_text",
      sectionId: "sec_a",
      prompt: "Di mana Anda dilahirkan?",
      description: "Tuliskan kota atau kabupaten tempat Anda dilahirkan.",
      required: true,
      maxLength: 150,
      placeholder: "Contoh: Bandung / Kabupaten Sleman",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Apakah Anda pernah memiliki pengalaman melakukan aktivitas seksual anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Ya, pernah", "Belum pernah", "Tidak ingin menjawab"],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda melakukan aktivitas seksual anal dalam 12 bulan terakhir?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "1–2 kali",
        "3–5 kali",
        "6–10 kali",
        "Lebih dari 10 kali",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa alasan yang membuat Anda tertarik atau bersedia mencoba aktivitas seksual anal?",
      description: "Pilih maksimal 4 pilihan.",
      required: true,
      maxSelect: 4,
      allowOther: false,
      options: [
        "Rasa ingin tahu",
        "Keinginan pribadi",
        "Ingin mencoba pengalaman baru bersama pasangan",
        "Ajakan atau keinginan pasangan",
        "Merasa aktivitas tersebut menyenangkan",
        "Ingin mengeksplorasi preferensi seksual",
        "Pengaruh pengalaman atau informasi yang pernah diperoleh",
        "Alasan lainnya",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar ketertarikan pribadi Anda terhadap aktivitas seksual anal?",
      description:
        "1 = Tidak tertarik sama sekali · 2 = Kurang tertarik · 3 = Cukup tertarik · 4 = Tertarik · 5 = Sangat tertarik",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Tidak tertarik sama sekali",
      maxLabel: "Sangat tertarik",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Bagaimana pandangan Anda terhadap aktivitas seksual anal secara umum?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat positif",
        "Positif",
        "Netral",
        "Negatif",
        "Sangat negatif",
        "Belum memiliki pandangan",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar aktivitas seksual anal merupakan keinginan bersama antara Anda dan pasangan?",
      description:
        "0% = Sepenuhnya keinginan saya · 50% = Keinginan bersama yang seimbang · 100% = Sepenuhnya keinginan pasangan",
      required: true,
      minLabel: "0% = Sepenuhnya keinginan saya",
      maxLabel: "100% = Sepenuhnya keinginan pasangan",
      step: 5,
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Ketika Anda sendiri sedang menginginkan aktivitas seksual anal, apakah Anda memiliki keinginan untuk meminta atau mengajak pasangan melakukannya?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat ingin",
        "Ingin",
        "Kadang-kadang ingin",
        "Jarang memiliki keinginan",
        "Tidak ingin",
        "Belum pernah memiliki pengalaman",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar rasa penasaran Anda terhadap pengalaman aktivitas seksual anal?",
      description:
        "1 = Tidak penasaran · 2 = Sedikit penasaran · 3 = Cukup penasaran · 4 = Penasaran · 5 = Sangat penasaran",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Tidak penasaran",
      maxLabel: "Sangat penasaran",
    },

    // Bagian B — Sensasi, Kenyamanan, dan Kenikmatan
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Secara keseluruhan, bagaimana tingkat kenikmatan yang Anda rasakan saat melakukan aktivitas seksual anal?",
      description:
        "1 = Sangat tidak menikmati · 2 = Kurang menikmati · 3 = Cukup menikmati · 4 = Menikmati · 5 = Sangat menikmati",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak menikmati",
      maxLabel: "Sangat menikmati",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt: "Seberapa nyaman Anda saat melakukan aktivitas seksual anal?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Sensasi apa yang paling sering Anda rasakan saat melakukan aktivitas seksual anal?",
      required: true,
      allowOther: false,
      options: [
        "Menyenangkan",
        "Menimbulkan rasa penasaran",
        "Memberikan sensasi berbeda",
        "Membuat lebih dekat dengan pasangan",
        "Menimbulkan rasa tidak nyaman",
        "Menimbulkan rasa sakit",
        "Campuran sensasi menyenangkan dan tidak nyaman",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Dalam kondisi apa Anda lebih mudah merasakan kenyamanan dan kenikmatan saat melakukan aktivitas seksual anal?",
      required: true,
      allowOther: false,
      options: [
        "Saat suasana hati sedang baik",
        "Saat merasa rileks dan tidak terburu-buru",
        "Saat merasa dekat secara emosional dengan pasangan",
        "Saat benar-benar menginginkannya",
        "Saat pasangan memahami batasan saya",
        "Saat komunikasi dengan pasangan berjalan baik",
        "Saat merasa aman dan percaya kepada pasangan",
        "Tidak ada kondisi tertentu",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Apakah kondisi emosional yang tenang memengaruhi tingkat kenyamanan dan kenikmatan Anda saat melakukan aktivitas seksual anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum pernah mencoba",
      options: [
        "Sangat tidak berpengaruh",
        "Tidak berpengaruh",
        "Netral",
        "Berpengaruh",
        "Sangat berpengaruh",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa penting rasa percaya kepada pasangan bagi kenyamanan Anda dalam aktivitas seksual anal?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak penting",
        "Tidak penting",
        "Netral",
        "Penting",
        "Sangat penting",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa besar komunikasi dengan pasangan memengaruhi pengalaman aktivitas seksual anal Anda?",
      description:
        "1 = Tidak berpengaruh · 2 = Sedikit berpengaruh · 3 = Cukup berpengaruh · 4 = Berpengaruh · 5 = Sangat berpengaruh",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Tidak berpengaruh",
      maxLabel: "Sangat berpengaruh",
    },
    {
      type: "binary_choice",
      sectionId: "sec_b",
      prompt:
        "Apakah Anda pernah merasa tidak nyaman saat melakukan aktivitas seksual anal?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Faktor apa yang paling memengaruhi kenyamanan Anda dalam aktivitas seksual anal?",
      description: "Pilih maksimal 3 pilihan.",
      required: true,
      maxSelect: 3,
      allowOther: false,
      options: [
        "Kesiapan diri",
        "Keinginan pribadi",
        "Kepercayaan kepada pasangan",
        "Komunikasi dengan pasangan",
        "Kondisi emosional",
        "Suasana dan privasi",
        "Tidak adanya tekanan dari pasangan",
        "Kondisi fisik",
        "Faktor lainnya",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa penting bagi Anda untuk dapat menghentikan aktivitas seksual anal kapan pun ketika merasa tidak nyaman?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak penting",
        "Tidak penting",
        "Netral",
        "Penting",
        "Sangat penting",
      ],
    },

    // Bagian C — Perbandingan dan Preferensi
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Mana yang lebih Anda nikmati: memberikan seks oral pada penis pasangan atau melakukan seks anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Lebih menikmati memberikan seks oral pada penis pasangan",
        "Lebih menikmati melakukan seks anal",
        "Keduanya sama-sama saya nikmati",
        "Belum pernah mencoba salah satunya",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Mana yang lebih Anda sukai: menerima hickey (cupang) dari pasangan atau melakukan seks anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Lebih menyukai menerima hickey (cupang) dari pasangan",
        "Lebih menyukai melakukan seks anal",
        "Keduanya sama-sama saya sukai",
        "Belum pernah mencoba salah satunya",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Aspek apa dari aktivitas seksual anal yang paling menarik atau Anda sukai?",
      description: "Pilih maksimal 4 pilihan.",
      required: true,
      maxSelect: 4,
      allowOther: false,
      options: [
        "Sensasi yang berbeda dari aktivitas seksual lainnya",
        "Pengalaman baru bersama pasangan",
        "Kedekatan emosional dengan pasangan",
        "Rasa penasaran untuk mengeksplorasi pengalaman",
        "Merasa lebih intim dengan pasangan",
        "Kepuasan pribadi",
        "Keinginan untuk mencoba sesuatu yang berbeda",
        "Tidak ada aspek yang menarik",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Urutkan faktor berikut berdasarkan tingkat kepentingannya dalam membuat Anda nyaman melakukan aktivitas seksual anal.",
      required: true,
      allowNA: false,
      options: [
        "Kesiapan diri",
        "Keinginan pribadi",
        "Kepercayaan kepada pasangan",
        "Komunikasi dengan pasangan",
        "Kondisi emosional",
        "Privasi",
        "Tidak adanya tekanan",
        "Kenyamanan fisik",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar keinginan Anda untuk melakukan aktivitas seksual anal kembali jika memiliki pengalaman yang menyenangkan?",
      description:
        "1 = Sama sekali tidak ingin · 2 = Kurang ingin · 3 = Mungkin ingin · 4 = Ingin · 5 = Sangat ingin",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak ingin",
      maxLabel: "Sangat ingin",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apakah Anda lebih menyukai aktivitas seksual anal sebagai bagian dari hubungan intim bersama pasangan atau sebagai pengalaman yang berdiri sendiri?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sebagai bagian dari hubungan intim bersama pasangan",
        "Sebagai pengalaman yang berdiri sendiri",
        "Keduanya sama-sama saya sukai",
        "Tidak memiliki preferensi",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar preferensi Anda terhadap aktivitas seksual anal dibandingkan pengalaman intim yang biasa Anda lakukan?",
      description:
        "1 = Jauh kurang disukai · 2 = Kurang disukai · 3 = Sama saja · 4 = Lebih disukai · 5 = Jauh lebih disukai",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Jauh kurang disukai",
      maxLabel: "Jauh lebih disukai",
      allowNA: true,
      naLabel: "Tidak ingin menjawab",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Menurut pengalaman atau pandangan Anda, aktivitas seksual anal lebih memberikan kenikmatan dibandingkan aktivitas apa saja?",
      required: true,
      allowOther: false,
      options: [
        "Seks vaginal",
        "Memberikan seks oral pada penis pasangan",
        "Menerima seks oral",
        "Menerima hickey (cupang)",
        "Stimulasi klitoris",
        "Stimulasi payudara atau puting",
        "Fingering",
        "Petting",
        "Ciuman intim",
        "Sentuhan atau belaian sensual",
      ],
    },

    // Bagian D — Komunikasi, Batasan, dan Kesiapan
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa mudah bagi Anda membicarakan keinginan melakukan aktivitas seksual anal kepada pasangan?",
      description:
        "1 = Sangat sulit · 2 = Sulit · 3 = Cukup mudah · 4 = Mudah · 5 = Sangat mudah",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat sulit",
      maxLabel: "Sangat mudah",
    },
    {
      type: "binary_choice",
      sectionId: "sec_d",
      prompt:
        "Apakah pasangan Anda mengetahui pandangan atau preferensi Anda terhadap aktivitas seksual anal?",
      required: true,
      yesLabel: "Ya",
      noLabel: "Tidak",
    },
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa besar Anda merasa pasangan menghargai keputusan dan batasan pribadi Anda terkait aktivitas seksual anal?",
      required: true,
      allowNA: true,
      naLabel: "Belum memiliki pengalaman",
      options: [
        "Sangat tidak menghargai",
        "Tidak menghargai",
        "Netral",
        "Menghargai",
        "Sangat menghargai",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa penting bagi Anda untuk merasa siap, nyaman, dan terangsang sebelum memulai aktivitas seksual anal?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak penting",
        "Tidak penting",
        "Netral",
        "Penting",
        "Sangat penting",
      ],
    },
    {
      // 3 pilihan (Ya, Tidak, Tidak ingin menjawab) -> Single Choice agar seluruh 3 opsi terjaga
      type: "option_choice",
      sectionId: "sec_d",
      prompt:
        "Apakah Anda pernah melakukan aktivitas seksual anal meskipun sebenarnya sedang tidak menginginkannya?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Ya", "Tidak", "Tidak ingin menjawab"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa nyaman Anda menyampaikan kepada pasangan apabila ingin menghentikan aktivitas seksual anal?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "likert_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa penting kesepakatan bersama sebelum melakukan aktivitas seksual anal?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak penting",
        "Tidak penting",
        "Netral",
        "Penting",
        "Sangat penting",
      ],
    },

    // Bagian E — Kebiasaan, Psikologi, dan Evaluasi
    {
      type: "multiple_choice",
      sectionId: "sec_e",
      prompt:
        "Dalam situasi seperti apa Anda paling mungkin bersedia melakukan aktivitas seksual anal?",
      required: true,
      allowOther: false,
      options: [
        "Ketika sedang menginginkannya",
        "Ketika suasana hati sedang baik",
        "Ketika merasa dekat dengan pasangan",
        "Ketika memiliki waktu dan privasi yang cukup",
        "Ketika merasa nyaman dan siap",
        "Ketika pasangan juga menginginkannya",
        "Tidak memiliki situasi khusus",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_e",
      prompt:
        "Dalam persentase, seberapa besar Anda menyukai aktivitas seksual secara umum?",
      description:
        "0% = Sama sekali tidak menyukai · 50% = Cukup menyukai · 100% = Sangat menyukai",
      required: true,
      minLabel: "0% = Sama sekali tidak menyukai",
      maxLabel: "100% = Sangat menyukai",
      step: 5,
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar ketertarikan Anda untuk melakukan aktivitas seksual anal dibandingkan aktivitas seksual lainnya?",
      description:
        "1 = Jauh kurang tertarik · 2 = Kurang tertarik · 3 = Sama saja · 4 = Lebih tertarik · 5 = Jauh lebih tertarik",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Jauh kurang tertarik",
      maxLabel: "Jauh lebih tertarik",
    },
    {
      type: "likert_scale",
      sectionId: "sec_e",
      prompt:
        "Apakah Anda merasa memiliki pengetahuan yang cukup mengenai aspek kesehatan dan kebersihan terkait aktivitas seksual anal?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak setuju",
        "Tidak setuju",
        "Netral",
        "Setuju",
        "Sangat setuju",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_e",
      prompt:
        "Bagaimana perasaan psikologis yang paling sering Anda rasakan ketika memikirkan atau melakukan aktivitas seksual anal?",
      required: true,
      allowOther: false,
      options: [
        "Merasa penasaran",
        "Merasa senang dan bersemangat",
        "Merasa lebih dekat secara emosional dengan pasangan",
        "Merasa percaya diri",
        "Merasa bebas mengekspresikan keinginan pribadi",
        "Merasa rileks dan nyaman",
        "Merasa malu atau canggung",
        "Merasa ragu atau bimbang",
        "Merasa tertekan oleh harapan pasangan",
        "Tidak memiliki perasaan tertentu",
        "Belum pernah mencoba",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa penting informasi mengenai kesehatan dan kebersihan sebelum melakukan aktivitas seksual anal?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak penting",
        "Tidak penting",
        "Netral",
        "Penting",
        "Sangat penting",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar rasa aman yang Anda rasakan ketika melakukan aktivitas seksual anal bersama pasangan yang dipercaya?",
      description:
        "1 = Sangat tidak aman · 2 = Tidak aman · 3 = Cukup aman · 4 = Aman · 5 = Sangat aman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak aman",
      maxLabel: "Sangat aman",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar aktivitas seksual anal memengaruhi kedekatan intim Anda dengan pasangan?",
      description:
        "1 = Sangat mengurangi kedekatan · 2 = Sedikit mengurangi kedekatan · 3 = Tidak berpengaruh · 4 = Meningkatkan kedekatan · 5 = Sangat meningkatkan kedekatan",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat mengurangi kedekatan",
      maxLabel: "Sangat meningkatkan kedekatan",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "option_choice",
      sectionId: "sec_e",
      prompt:
        "Bagaimana kecenderungan Anda terhadap aktivitas seksual anal di masa mendatang?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Ingin lebih sering melakukannya",
        "Ingin melakukannya dengan frekuensi yang sama",
        "Ingin lebih jarang melakukannya",
        "Tidak ingin melakukannya lagi",
        "Belum tahu",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar Anda merasa puas dengan pengalaman aktivitas seksual anal yang pernah Anda miliki?",
      description:
        "1 = Sangat tidak puas · 2 = Tidak puas · 3 = Cukup puas · 4 = Puas · 5 = Sangat puas",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak puas",
      maxLabel: "Sangat puas",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar Anda merasa mampu mengendalikan kenyamanan, ritme, dan batasan pribadi selama aktivitas seksual anal?",
      description:
        "1 = Sangat tidak mampu · 2 = Kurang mampu · 3 = Cukup mampu · 4 = Mampu · 5 = Sangat mampu",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak mampu",
      maxLabel: "Sangat mampu",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Secara keseluruhan, bagaimana penilaian Anda terhadap aktivitas seksual anal berdasarkan pengalaman dan pandangan pribadi?",
      description:
        "1 = Sangat tidak menyukai · 2 = Tidak menyukai · 3 = Netral · 4 = Menyukai · 5 = Sangat menyukai",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak menyukai",
      maxLabel: "Sangat menyukai",
      allowNA: true,
      naLabel: "Belum pernah mencoba / Tidak ingin menjawab",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar aktivitas seksual anal membuat Anda merasa lebih dekat secara emosional dengan pasangan?",
      description:
        "1 = Sama sekali tidak · 2 = Sedikit · 3 = Cukup besar · 4 = Besar · 5 = Sangat besar",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak",
      maxLabel: "Sangat besar",
      allowNA: true,
      naLabel: "Belum pernah mencoba",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa nyaman Anda mengekspresikan keinginan pribadi terkait aktivitas seksual anal kepada pasangan?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar aktivitas seksual anal sesuai dengan preferensi dan keinginan pribadi Anda, bukan semata-mata karena keinginan pasangan?",
      description:
        "1 = Sama sekali tidak sesuai · 2 = Kurang sesuai · 3 = Cukup sesuai · 4 = Sesuai · 5 = Sangat sesuai",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak sesuai",
      maxLabel: "Sangat sesuai",
      allowNA: true,
      naLabel: "Belum pernah memiliki pengalaman / Tidak ingin menjawab",
    },
  ],
};

async function main() {
  let cookieHeader = "";
  // Attempt login first (works seamlessly whether auth proxy is active or not)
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
    // ignore if auth endpoint not deployed yet
  }

  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(WOMEN_SURVEY_PAYLOAD),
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
