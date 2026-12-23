import { PackageCode, Prisma, QuizType, TemplateType } from "../src/generated/prisma/client";

type OptionSeed = { label: string; packageCode?: PackageCode; templateType?: TemplateType };
export type QuizSeed = { type: QuizType; title: string; questions: { question: string; options: OptionSeed[] }[] };

// ANG-04: harga masih contoh, nanti Angel ganti sendiri dari admin panel
export const PACKAGES: Prisma.PackageCreateInput[] = [
  {
    code: "TEMPLATE",
    name: "Template",
    description: "1 template jadwal sesuai rutinitasmu, ditentukan lewat kuis.",
    price: 150000,
    color: "#2563EB",
    sortOrder: 1,
  },
  {
    code: "PERSONALIZED",
    name: "Personalized Program",
    description: "Program custom yang disusun Angel setelah diskusi via WhatsApp.",
    price: 350000,
    color: "#F59E0B",
    sortOrder: 2,
    upgradeOfferText: "Mau dipantau langsung tiap minggu? Upgrade ke 1on1 Coaching Online.",
  },
  {
    code: "ONLINE_1ON1",
    name: "1on1 Coaching Online",
    description: "4 sesi Zoom 1 jam per bulan di hari & jam yang sama, plus 1 sesi technical meeting.",
    price: 800000,
    color: "#10B981",
    sortOrder: 3,
    upgradeOfferText: "Mau dilatih langsung tatap muka? Upgrade ke 1on1 Coaching Offline.",
  },
  {
    code: "OFFLINE_1ON1",
    name: "1on1 Coaching Offline",
    description: "Sesi tatap muka di tempatmu atau tempat yang disediakan.",
    price: 1500000,
    color: "#8B5CF6",
    sortOrder: 4,
  },
];

// paket 4 paling tinggi, jadi tidak punya tujuan upgrade
export const UPGRADES: [PackageCode, PackageCode][] = [
  ["PERSONALIZED", "ONLINE_1ON1"],
  ["ONLINE_1ON1", "OFFLINE_1ON1"],
];

// file PDF menyusul dari Angel, diupload lewat admin panel (ANG-22)
export const TEMPLATES: Prisma.TemplateCreateInput[] = [
  { type: "NGANGGUR", title: "Template Nganggur" },
  { type: "KULIAHAN", title: "Template Kuliahan" },
  { type: "KANTORAN", title: "Template Kantoran" },
  { type: "GYM_RAT", title: "Template Gym Rat" },
];

export const SITE_SETTING: Prisma.SiteSettingCreateInput = {
  id: 1,
  marqueeText: "Selamat datang di Dahuman Carpenter! Bentuk badan ideal tanpa harus diet strict.",
};

// pertanyaan usulan developer, menunggu persetujuan Angel. Kalau seri, jawaban pertanyaan pertama yang menentukan
export const QUIZZES: QuizSeed[] = [
  {
    type: "PACKAGE_RECOMMENDATION",
    title: "Paket mana yang cocok buat kamu?",
    questions: [
      {
        question: "Seberapa dekat kamu ingin didampingi?",
        options: [
          { label: "Cukup panduan jadwal, aku jalanin sendiri", packageCode: "TEMPLATE" },
          { label: "Program khusus buatku, tapi latihan sendiri", packageCode: "PERSONALIZED" },
          { label: "Dipantau rutin lewat video call", packageCode: "ONLINE_1ON1" },
          { label: "Dilatih langsung tatap muka", packageCode: "OFFLINE_1ON1" },
        ],
      },
      {
        question: "Apa target kamu sekarang?",
        options: [
          { label: "Mulai hidup lebih sehat dan teratur", packageCode: "TEMPLATE" },
          { label: "Target spesifik, misalnya turun berat atau naik massa otot", packageCode: "PERSONALIZED" },
          { label: "Gerakan dikoreksi dan progres dievaluasi tiap minggu", packageCode: "ONLINE_1ON1" },
          { label: "Dipandu penuh dari awal sampai bisa sendiri", packageCode: "OFFLINE_1ON1" },
        ],
      },
      {
        question: "Berapa banyak waktu yang bisa kamu luangkan untuk dibimbing?",
        options: [
          { label: "Nggak perlu sesi, aku atur waktuku sendiri", packageCode: "TEMPLATE" },
          { label: "Cukup diskusi di awal lewat chat", packageCode: "PERSONALIZED" },
          { label: "1 jam seminggu lewat Zoom", packageCode: "ONLINE_1ON1" },
          { label: "Siap ketemu langsung tiap minggu", packageCode: "OFFLINE_1ON1" },
        ],
      },
      {
        question: "Kamu paling gampang belajar dengan cara apa?",
        options: [
          { label: "Baca panduan lalu ikuti sendiri", packageCode: "TEMPLATE" },
          { label: "Dapat program pribadi lalu jalan sendiri", packageCode: "PERSONALIZED" },
          { label: "Diskusi dan evaluasi rutin secara online", packageCode: "ONLINE_1ON1" },
          { label: "Dicontohkan langsung di tempat", packageCode: "OFFLINE_1ON1" },
        ],
      },
    ],
  },
  {
    type: "TEMPLATE_SELECTION",
    title: "Template mana yang pas dengan rutinitasmu?",
    questions: [
      {
        question: "Kesibukan utamamu sehari-hari apa?",
        options: [
          { label: "Lagi nggak terikat jadwal kerja atau kuliah", templateType: "NGANGGUR" },
          { label: "Kuliah", templateType: "KULIAHAN" },
          { label: "Kerja kantoran", templateType: "KANTORAN" },
          { label: "Latihan di gym sudah jadi rutinitasku", templateType: "GYM_RAT" },
        ],
      },
      {
        question: "Kapan waktu luangmu paling banyak?",
        options: [
          { label: "Hampir sepanjang hari", templateType: "NGANGGUR" },
          { label: "Di sela jadwal kuliah, nggak menentu", templateType: "KULIAHAN" },
          { label: "Pagi sebelum kerja atau malam setelah pulang", templateType: "KANTORAN" },
          { label: "Aku sudah punya jam latihan tetap", templateType: "GYM_RAT" },
        ],
      },
      {
        question: "Kamu biasanya latihan di mana?",
        options: [
          { label: "Di rumah, tanpa alat", templateType: "NGANGGUR" },
          { label: "Di kos atau kampus, alat seadanya", templateType: "KULIAHAN" },
          { label: "Dekat rumah atau kantor, waktunya singkat", templateType: "KANTORAN" },
          { label: "Di gym dengan alat lengkap", templateType: "GYM_RAT" },
        ],
      },
    ],
  },
];
