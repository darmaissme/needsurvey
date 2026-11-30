#!/usr/bin/env node

/**
 * Seeds "Women's Sexual Fantasies & Curiosity — Survei Mendalam Fantasi, Imajinasi, dan Rasa Penasaran Seksual Perempuan"
 * (3 sections, 16 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-womens-sexual-fantasies-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const WOMENS_SEXUAL_FANTASIES_PAYLOAD = {
  title:
    "Women's Sexual Fantasies & Curiosity — Survei Mendalam Fantasi, Imajinasi, dan Rasa Penasaran Seksual Perempuan",
  description: [
    "Setiap perempuan dapat memiliki fantasi seksual yang berbeda. Ada fantasi yang muncul secara spontan, ada yang sering dibayangkan ketika sedang sendiri, dan ada pula keinginan yang selama ini belum pernah diceritakan kepada pasangan.",
    "Survei ini bertujuan mengeksplorasi fantasi seksual perempuan secara lebih mendalam, mulai dari isi imajinasi, sosok pria yang dibayangkan, bagian tubuh yang menarik perhatian, bagian tubuh yang ingin mendapatkan sentuhan, respons gairah ketika berfantasi, hingga keinginan untuk berbagi atau mewujudkan fantasi bersama pasangan.",
    "Survei ditujukan kepada perempuan dewasa berusia minimal 18 tahun. Jawaban bersifat anonim dan sukarela. Tidak ada jawaban benar atau salah. Fantasi tidak selalu berarti keinginan untuk benar-benar melakukannya.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Isi dan Gambaran Fantasi Seksual" },
    { id: "sec_b", title: "Bagian B — Gairah dan Respons Ketika Berfantasi" },
    { id: "sec_c", title: "Bagian C — Berbagi dan Mewujudkan Fantasi" },
  ],
  questions: [
    // Bagian A — Isi dan Gambaran Fantasi Seksual
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering fantasi seksual muncul dalam pikiran Anda selama 30 hari terakhir?",
      description:
        "Hitung ketika Anda sengaja membayangkan maupun ketika fantasi muncul secara spontan.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "1–2 kali dalam sebulan",
        "Beberapa kali dalam seminggu",
        "Hampir setiap hari",
        "Beberapa kali dalam sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana biasanya fantasi seksual muncul dalam pikiran Anda?",
      description: "Pilih semua pola yang sesuai dengan pengalaman Anda.",
      required: true,
      allowOther: false,
      options: [
        "Muncul secara spontan tanpa disengaja",
        "Sengaja membayangkan adegan seksual tertentu",
        "Muncul ketika sedang merasa bergairah",
        "Muncul ketika sedang masturbasi",
        "Muncul ketika sedang bersama pasangan",
        "Muncul setelah melihat atau membaca konten seksual",
        "Muncul ketika mengingat pengalaman seksual sebelumnya",
        "Muncul ketika sedang melamun atau berkhayal",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Tema fantasi seksual seperti apa yang pernah muncul dalam pikiran Anda?",
      description:
        "Pilih tema yang benar-benar pernah terlintas dalam pikiran, bukan sekadar tema yang Anda ketahui.",
      required: true,
      allowOther: false,
      options: [
        "Membayangkan berhubungan seksual dengan pasangan sendiri",
        "Membayangkan berhubungan seksual dengan pria lain selain pasangan",
        "Membayangkan seseorang yang dikagumi atau selebritas",
        "Membayangkan pria dewasa yang belum pernah dikenal",
        "Membayangkan tokoh fiksi atau karakter tertentu",
        "Membayangkan hubungan seksual bertiga (threesome)",
        "Membayangkan hubungan seksual dengan lebih dari satu orang dewasa",
        "Membayangkan diri sendiri menjadi pemeran dalam film dewasa",
        "Membayangkan menyaksikan pasangan melakukan aktivitas seksual dengan orang dewasa lain",
        "Membayangkan diri sendiri menjadi pusat perhatian seksual",
        "Membayangkan peran dominan atau submissive",
        "Memiliki fantasi lain yang tidak tercantum",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Siapa yang biasanya muncul sebagai sosok dalam fantasi seksual Anda?",
      description:
        "Pertanyaan ini membahas siapa yang muncul dalam imajinasi Anda, bukan siapa yang benar-benar ingin Anda ajak melakukan hubungan seksual.",
      required: true,
      allowOther: false,
      options: [
        "Pasangan saat ini",
        "Mantan pasangan",
        "Pria yang dikenal secara pribadi",
        "Pria yang dikagumi",
        "Selebritas atau tokoh terkenal",
        "Pria asing yang tidak dikenal",
        "Tokoh fiksi",
        "Lebih dari satu pria dewasa",
        "Sosok tanpa identitas atau wajah yang jelas",
        "Tidak memiliki sosok tertentu dalam fantasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Bagian tubuh pria apa yang paling sering menarik perhatian Anda atau muncul dalam fantasi seksual Anda?",
      description:
        "Pilih bagian tubuh pria yang paling sering Anda bayangkan atau menjadi daya tarik dalam fantasi seksual.",
      required: true,
      allowOther: false,
      options: [
        "Wajah dan mata",
        "Bibir dan mulut",
        "Leher",
        "Bahu",
        "Dada",
        "Perut atau otot perut",
        "Lengan dan tangan",
        "Punggung",
        "Bokong",
        "Paha dan kaki",
        "Penis",
        "Seluruh tubuh pria",
        "Tidak ada bagian tertentu",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Bagian tubuh Anda sendiri mana yang paling ingin Anda bayangkan mendapatkan sentuhan dari pria dalam fantasi seksual Anda?",
      description:
        "Pilih bagian tubuh yang ingin Anda bayangkan mendapatkan sentuhan atau stimulasi dari pria dalam fantasi seksual Anda.",
      required: true,
      allowOther: false,
      options: [
        "Bibir",
        "Leher",
        "Payudara",
        "Puting payudara",
        "Perut atau pinggang",
        "Paha bagian dalam",
        "Bokong",
        "Area vagina",
        "Klitoris",
        "Area anus",
        "Beberapa bagian tubuh sekaligus",
        "Tidak ada bagian tertentu",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Peran seperti apa yang biasanya Anda bayangkan sedang Anda jalani dalam fantasi seksual?",
      description:
        "Pilih peran yang paling sering muncul dalam imajinasi Anda.",
      required: true,
      allowOther: false,
      options: [
        "Saya menjadi pihak yang memulai aktivitas seksual",
        "Saya menjadi pihak yang mengambil kendali",
        "Saya menjadi pihak yang menerima perhatian dan rangsangan",
        "Saya berada dalam peran submissive",
        "Saya dan pasangan memiliki peran yang seimbang",
        "Saya menjadi pusat perhatian pasangan",
        "Saya membayangkan diri sebagai pengamat adegan",
        "Peran saya berubah-ubah tergantung fantasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Aktivitas seksual apa saja yang pernah muncul dalam fantasi Anda?",
      description:
        "Pilih aktivitas yang benar-benar pernah Anda bayangkan, meskipun belum pernah dilakukan.",
      required: true,
      allowOther: false,
      options: [
        "Berciuman dan sentuhan intim",
        "Foreplay",
        "Seks oral",
        "Penetrasi vaginal",
        "Seks anal",
        "Stimulasi klitoris",
        "Stimulasi payudara atau puting",
        "Masturbasi",
        "Menggunakan sex toys",
        "Roleplay seksual",
        "Hubungan seksual bertiga",
        "Aktivitas seksual dengan beberapa orang dewasa",
        "Kombinasi beberapa aktivitas seksual",
      ],
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Jika harus menceritakan satu fantasi seksual yang paling sering muncul dalam pikiran Anda, seperti apa gambaran fantasi tersebut?",
      description:
        "Ceritakan siapa yang muncul, bagian tubuh yang menjadi perhatian, aktivitas yang dibayangkan, peran Anda, dan bagian mana yang paling membuat Anda tertarik. Tidak perlu menyebutkan nama orang sebenarnya.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan gambaran fantasi Anda...",
    },

    // Bagian B — Gairah dan Respons Ketika Berfantasi
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Apakah membayangkan fantasi seksual dapat membuat Anda merasa terangsang meskipun tidak ada rangsangan fisik dari orang lain?",
      description:
        "Bayangkan ketika Anda sedang sendiri dan hanya menggunakan imajinasi tanpa aktivitas seksual bersama orang lain.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Ya, sangat mudah terangsang hanya dengan membayangkan",
        "Ya, cukup mudah terangsang",
        "Kadang-kadang, tergantung fantasinya",
        "Jarang merasa terangsang hanya dengan berfantasi",
        "Tidak, fantasi tidak terlalu memengaruhi gairah saya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya Anda rasakan secara fisik atau emosional ketika fantasi seksual mulai membuat Anda terangsang?",
      description: "Pilih semua respons yang pernah Anda rasakan.",
      required: true,
      allowOther: false,
      options: [
        "Detak jantung meningkat",
        "Tubuh terasa lebih hangat",
        "Area genital terasa lebih sensitif",
        "Mengalami lubrikasi atau pelumasan vagina",
        "Muncul keinginan untuk melakukan masturbasi",
        "Merasa bersemangat atau bergairah",
        "Merasa senang dan menikmati imajinasi",
        "Merasa lebih fokus pada fantasi tersebut",
        "Merasa berdebar atau gugup",
        "Tidak merasakan perubahan fisik yang jelas",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya Anda lakukan ketika sedang menikmati fantasi seksual?",
      description:
        "Pilih semua tindakan yang sesuai dengan kebiasaan Anda ketika fantasi seksual muncul.",
      required: true,
      allowOther: false,
      options: [
        "Hanya membayangkan tanpa melakukan aktivitas fisik",
        "Melakukan masturbasi",
        "Menyentuh atau membelai payudara sendiri",
        "Menyentuh atau merangsang area genital sendiri",
        "Menggabungkan fantasi dengan stimulasi tubuh lainnya",
        "Membaca cerita atau melihat konten yang berkaitan dengan fantasi",
        "Mengingat atau membayangkan kembali pengalaman seksual sebelumnya",
        "Menceritakan fantasi kepada pasangan",
        "Mengalihkan pikiran ke aktivitas lain",
        "Memiliki kebiasaan lainnya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang paling membuat fantasi seksual tersebut terasa menarik bagi Anda?",
      description:
        "Pilih semua hal yang menurut Anda menjadi daya tarik fantasi tersebut.",
      required: true,
      allowOther: false,
      options: [
        "Sosok pria yang muncul dalam fantasi",
        "Bagian tubuh yang dibayangkan",
        "Aktivitas seksual yang dibayangkan",
        "Peran yang saya jalani dalam fantasi",
        "Membayangkan diri sendiri sangat diinginkan",
        "Perasaan menjadi pusat perhatian",
        "Sensasi atau kenikmatan yang dibayangkan",
        "Rasa penasaran terhadap sesuatu yang berbeda",
        "Perasaan bebas mengekspresikan sisi seksual",
        "Kedekatan atau interaksi dengan sosok dalam fantasi",
      ],
    },

    // Bagian C — Berbagi dan Mewujudkan Fantasi
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apakah Anda bersedia menceritakan fantasi seksual pribadi kepada pasangan?",
      description:
        "Pikirkan apakah Anda nyaman membagikan isi imajinasi pribadi kepada pasangan.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Ya, saya sangat nyaman menceritakannya",
        "Ya, tetapi hanya fantasi tertentu",
        "Ingin menceritakannya, tetapi masih malu",
        "Ingin menceritakannya, tetapi takut dengan respons pasangan",
        "Bergantung pada seberapa dekat dan terbukanya komunikasi kami",
        "Lebih memilih menyimpan fantasi untuk diri sendiri",
        "Sudah pernah menceritakan sebagian besar fantasi saya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Menurut Anda, apa pengaruh berbagi fantasi seksual secara terbuka terhadap hubungan dengan pasangan?",
      description:
        "Pilih berdasarkan pengalaman atau pandangan pribadi Anda. Berbagi fantasi merupakan pilihan bersama, bukan kewajiban.",
      required: true,
      allowOther: false,
      options: [
        "Membuat pasangan lebih memahami keinginan saya",
        "Membuat pasangan merasa lebih diinginkan",
        "Meningkatkan keterbukaan dan komunikasi",
        "Menambah kedekatan emosional",
        "Membuat hubungan intim lebih bervariasi",
        "Meningkatkan rasa percaya satu sama lain",
        "Membuat hubungan terasa lebih menyenangkan dan harmonis",
        "Khawatir pasangan akan salah memahami fantasi saya",
        "Khawatir pasangan merasa cemburu atau tidak nyaman",
        "Menurut saya tidak terlalu berpengaruh",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apakah Anda tertarik untuk mempraktikkan salah satu fantasi seksual yang selama ini hanya ada dalam pikiran Anda bersama pasangan?",
      description:
        "Jawablah berdasarkan keinginan pribadi. Mewujudkan fantasi tetap memerlukan persetujuan, kesiapan, dan batasan yang disepakati bersama.",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat tertarik dan ingin mewujudkannya",
        "Tertarik, tetapi perlu membicarakannya terlebih dahulu dengan pasangan",
        "Ingin mencoba sebagian fantasi saja",
        "Masih penasaran, tetapi belum siap melakukannya",
        "Lebih suka fantasi tersebut tetap menjadi imajinasi",
        "Tidak tertarik untuk mewujudkannya",
        "Belum mengetahui keinginan saya",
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
    body: JSON.stringify(WOMENS_SEXUAL_FANTASIES_PAYLOAD),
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
