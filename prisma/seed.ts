import "dotenv/config";
import { prisma } from "../src/config/prisma-client.config";
import { PackageCode, Prisma } from "../src/generated/prisma/client";
import { Bcrypt } from "../src/lib/bcrypt.lib";
import { PACKAGES, QUIZZES, QuizSeed, SITE_SETTING, TEMPLATES, UPGRADES } from "./seed-data";

// ANG-04: data awal. Aman dijalankan berulang: data yang sudah ada tidak ditimpa, biar perubahan admin tidak hilang

type Tx = Prisma.TransactionClient;
type AdminSeed = { name: string; email: string; passwordHash: string };
type OptionSeed = QuizSeed["questions"][number]["options"][number];

function readAdminEnv() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  if (ADMIN_PASSWORD.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters");

  return { name: ADMIN_NAME || "Angel", email: ADMIN_EMAIL.trim().toLowerCase(), password: ADMIN_PASSWORD };
}

async function seedAdmin(tx: Tx, admin: AdminSeed) {
  const existing = await tx.user.findUnique({ where: { email: admin.email } });

  // jangan diam-diam menaikkan akun customer jadi admin
  if (existing && existing.role !== "ADMIN") throw new Error(`${admin.email} already exists as a non-admin user`);
  if (existing) return;

  const { name, email, passwordHash } = admin;

  // admin dibuat langsung terverifikasi, tidak perlu klik link email
  await tx.user.create({ data: { name, email, password: passwordHash, role: "ADMIN", emailVerifiedAt: new Date() } });
}

async function seedUpgrade(tx: Tx, from: PackageCode, to: PackageCode) {
  const pkg = await tx.package.findUniqueOrThrow({ where: { code: from } });

  // admin sudah mengatur tujuan upgrade sendiri, jangan ditimpa
  if (pkg.upgradeToId) return;

  await tx.package.update({ where: { code: from }, data: { upgradeTo: { connect: { code: to } } } });
}

async function seedPackages(tx: Tx) {
  for (const data of PACKAGES) {
    await tx.package.upsert({ where: { code: data.code }, update: {}, create: data });
  }

  for (const [from, to] of UPGRADES) await seedUpgrade(tx, from, to);
}

function buildOption({ label, packageCode, templateType }: OptionSeed, index: number) {
  return {
    label,
    sortOrder: index + 1,
    targetTemplateType: templateType,
    targetPackage: packageCode ? { connect: { code: packageCode } } : undefined,
  } satisfies Prisma.QuizOptionCreateWithoutQuestionInput;
}

async function seedQuiz(tx: Tx, { type, title, questions }: QuizSeed) {
  // pertanyaan cuma dibuat bareng kuisnya; kalau kuis sudah ada, isinya sudah milik admin
  if (await tx.quiz.findUnique({ where: { type } })) return;

  const create = questions.map(({ question, options }, index) => ({
    question,
    sortOrder: index + 1,
    options: { create: options.map(buildOption) },
  }));

  await tx.quiz.create({ data: { type, title, questions: { create } } });
}

async function main() {
  const { password, ...admin } = readAdminEnv();
  // hash di luar transaksi, bcrypt lambat dan transaksi punya batas waktu
  const passwordHash = await Bcrypt.hashPassword(password);

  await prisma.$transaction(
    async (tx) => {
      await seedAdmin(tx, { ...admin, passwordHash });
      await seedPackages(tx);
      for (const data of TEMPLATES) await tx.template.upsert({ where: { type: data.type }, update: {}, create: data });
      for (const quiz of QUIZZES) await seedQuiz(tx, quiz);
      await tx.siteSetting.upsert({ where: { id: 1 }, update: {}, create: SITE_SETTING });
    },
    { timeout: 60_000 },
  );
}

main()
  .then(() => console.log("Seed selesai"))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
