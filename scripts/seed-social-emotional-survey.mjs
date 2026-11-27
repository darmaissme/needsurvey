#!/usr/bin/env node

/**
 * Seeds "Survei Sosial dan Emosional" (5 sections, 20 questions) as DRAFT
 * via the existing POST /api/surveys endpoint.
 *
 * Usage:
 *   node scripts/seed-social-emotional-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const SOCIAL_EMOTIONAL_PAYLOAD = {
  title: "Survei Sosial dan Emosional",
  description: [
    "Survei ini bertujuan untuk memperoleh gambaran deskriptif mengenai kesadaran diri, pengelolaan emosi, kesadaran sosial, keterampilan hubungan sosial, serta pengambilan keputusan responden.",
    "Partisipasi bersifat sukarela dan anonim. Tidak terdapat jawaban benar atau salah; mohon menjawab berdasarkan pengalaman dan kebiasaan aktual Anda sehari-hari.",
    "Mohon tidak mencantumkan informasi identitas pribadi pada jawaban tertulis. Dengan melanjutkan pengisian, Anda menyatakan bersedia berpartisipasi secara sukarela.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "A. Kesadaran Diri (Self-Awareness)" },
    { id: "sec_b", title: "B. Pengelolaan Emosi (Self-Management)" },
    { id: "sec_c", title: "C. Kesadaran Sosial (Social Awareness)" },
    { id: "sec_d", title: "D. Keterampilan Hubungan Sosial (Relationship Skills)" },
    {
      id: "sec_e",
      title:
        "E. Pengambilan Keputusan dan Evaluasi Diri (Responsible Decision-Making)",
    },
  ],
  questions: [
    // A. Kesadaran Diri (Self-Awareness)
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      type: "likert_scale",
      sectionId: "sec_a",
      prompt: "Seberapa baik Anda mengenali emosi yang sedang Anda rasakan?",
      required: true,
      allowNA: false,
      options: [
        "Sangat tidak baik",
        "Tidak baik",
        "Cukup",
        "Baik",
        "Sangat baik",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar Anda memahami kelebihan dan kekurangan diri sendiri?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Emosi apa yang paling sering Anda rasakan dalam kehidupan sehari-hari?",
      required: true,
      allowOther: true,
      options: [
        "Bahagia",
        "Tenang",
        "Antusias",
        "Cemas",
        "Sedih",
        "Marah",
        "Kecewa",
        "Takut",
        "Kesepian",
      ],
    },

    // B. Pengelolaan Emosi (Self-Management)
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa baik Anda mengendalikan emosi ketika menghadapi situasi yang sulit?",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat Tidak Baik",
      maxLabel: "Sangat Baik",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Ketika merasa marah atau kecewa, apa yang biasanya Anda lakukan?",
      required: true,
      allowOther: true,
      options: [
        "Menenangkan diri terlebih dahulu",
        "Berbicara dengan orang lain",
        "Menyendiri sementara",
        "Melakukan aktivitas yang disukai",
        "Mengungkapkan perasaan secara langsung",
        "Memendam perasaan",
        "Sulit mengendalikan reaksi",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa besar kemampuan Anda mengelola stres dalam kehidupan sehari-hari?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },
    {
      type: "short_text",
      sectionId: "sec_b",
      prompt:
        "Apa hal yang paling sering membuat Anda merasa tertekan secara emosional?",
      required: true,
      maxLength: 200,
      placeholder: "Tulis jawaban singkat...",
    },

    // C. Kesadaran Sosial (Social Awareness)
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa mudah Anda memahami perasaan orang lain melalui perkataan atau perilakunya?",
      required: true,
      allowNA: false,
      options: [
        "Sangat sulit",
        "Sulit",
        "Cukup mudah",
        "Mudah",
        "Sangat mudah",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa sering Anda berusaha memahami sudut pandang orang lain sebelum memberikan penilaian?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Bagaimana respons Anda ketika melihat seseorang sedang mengalami kesulitan emosional?",
      required: true,
      allowOther: false,
      options: [
        "Menawarkan bantuan secara langsung",
        "Mendengarkan ceritanya",
        "Memberikan dukungan atau motivasi",
        "Memberikan saran",
        "Menunggu sampai orang tersebut meminta bantuan",
        "Tidak tahu harus berbuat apa",
        "Cenderung menghindar",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar kepedulian Anda terhadap perasaan dan kondisi orang-orang di sekitar?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },

    // D. Keterampilan Hubungan Sosial (Relationship Skills)
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa nyaman Anda menyampaikan pendapat di hadapan orang lain?",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat Tidak Nyaman",
      maxLabel: "Sangat Nyaman",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Bagaimana biasanya Anda menyelesaikan konflik atau perbedaan pendapat dengan orang lain?",
      required: true,
      allowOther: true,
      options: [
        "Berdiskusi untuk mencari solusi bersama",
        "Mendengarkan sudut pandang masing-masing",
        "Meminta bantuan pihak ketiga",
        "Mengalah untuk menghindari konflik",
        "Menghindari pembicaraan",
        "Mempertahankan pendapat sendiri",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa baik kemampuan Anda membangun dan mempertahankan hubungan sosial?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },
    {
      type: "long_text",
      sectionId: "sec_d",
      prompt:
        "Apa kesulitan terbesar yang Anda alami ketika berinteraksi atau menjalin hubungan dengan orang lain?",
      required: true,
      maxLength: 1000,
      placeholder: "Uraikan pengalaman Anda...",
    },

    // E. Pengambilan Keputusan dan Evaluasi Diri (Responsible Decision-Making)
    {
      type: "likert_scale",
      sectionId: "sec_e",
      prompt:
        "Sebelum mengambil keputusan penting, seberapa sering Anda mempertimbangkan dampaknya terhadap diri sendiri dan orang lain?",
      required: true,
      allowNA: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa percaya diri Anda dalam mengambil keputusan ketika menghadapi masalah?",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat Tidak Percaya Diri",
      maxLabel: "Sangat Percaya Diri",
    },
    {
      type: "percentage_scale",
      sectionId: "sec_e",
      prompt:
        "Seberapa besar kemampuan Anda bertanggung jawab atas tindakan dan keputusan yang telah diambil?",
      required: true,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    },
    {
      type: "long_text",
      sectionId: "sec_e",
      prompt:
        "Menurut Anda, aspek sosial atau emosional apa yang paling ingin Anda tingkatkan dalam diri sendiri?",
      required: true,
      maxLength: 1000,
      placeholder: "Uraikan aspek yang ingin ditingkatkan...",
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(SOCIAL_EMOTIONAL_PAYLOAD),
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
