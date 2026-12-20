# Coaching Angel: Backend

API untuk web coaching online fitness & nutrisi milik Angel. Role: CUSTOMER, ADMIN.
Stack: Express 5, TypeScript strict (CommonJS), Prisma 7 (bukan 8), PostgreSQL di Supabase, Zod 4, Vitest.

## Struktur
- Alur: route → controller → service → Prisma.
- `src/features/<nama-jamak>/` berisi `x.route.ts`, `x.controller.ts`, `x.service.ts`. Schema Zod di `src/validators/x.validator.ts`.
- File kebab-case dengan akhiran peran. Folder dibuat saat dibutuhkan.
- Route: path dan middleware saja. Controller: `validate()`, ambil user dari `res.locals.payload`, panggil service, kirim response; tanpa query atau aturan bisnis. Service: aturan bisnis, query, transaksi, lempar `AppError`; tidak menyentuh `req`/`res`. Validator: tanpa query.
- Route baru dipasang di `src/server.ts` dengan `API_PREFIX`, sebelum `notFoundMiddleware`. `src/application/app.ts` hanya meneruskan app dari server.

## Gaya kode
- Controller dan service: `class` dengan method `static async`. Tanpa `try/catch` di controller, Express 5 meneruskan error async.
- Maksimal 300 baris per file, 15 baris per fungsi. Parameter lebih dari 3 jadi satu object.
- Fungsi bantu: `findX` (cari, lempar 404), `assertX` (cek aturan), `buildX` (susun data/filter).
- Cek gagal di awal lalu `throw`. Hindari `any`. Tidak ada `console.log` sisa, kode mati, atau import tak terpakai.
- Komentar bahasa Indonesia santai, menjelaskan alasan. Pesan error, validasi, dan response bahasa Inggris.
- Pilih solusi paling sederhana, jangan menambah yang tidak diminta.

## API dan keamanan
- Sukses: `{ success: true, message, data, meta? }`, `meta` (page, limit, total, totalPage) hanya untuk daftar. Gagal: `{ success: false, message, data: {} }`.
- Status: 400 tidak bisa diproses, 401 belum login, 403 role salah, 404 tidak ada atau milik orang lain, 409 bentrok, 413/415 file, 422 validasi, 500 tak terduga.
- Semua daftar punya pagination, filter, sort di server. `limit` maks 100, `sortBy` dibatasi `z.enum`.
- Semua input lewat Zod. File dicek ekstensi dan ukuran.
- ID dan role user dari token, bukan body/query. Batasi kepemilikan data di `where`.
- Path kata benda jamak, method sesuai arti.
- Password di-hash bcrypt. Password, token, `deletedAt` tidak ikut di response. Token verifikasi/reset sekali pakai dan berbatas waktu.
- Token login dibaca dari cookie `accessToken` atau header Bearer.

## Database
- DB snake_case lewat `@map`/`@@map`, kode camelCase. Tabel jamak, nilai enum huruf besar.
- ID UUID, waktu `Timestamptz(6)`, uang `Int`/`Decimal`. Data penting soft delete, query menyaring `deletedAt: null`.
- Index untuk kolom yang sering difilter, `@@unique` untuk aturan "hanya boleh satu".
- Uang, status, atau multi tabel: `prisma.$transaction` + `updateMany` bersyarat. Email dikirim setelah transaksi, gagal kirim tidak menggagalkan proses utama.
- Migrate memakai `DIRECT_URL`, runtime (adapter `PrismaPg`) memakai `DATABASE_URL`.
- "Hari ini" dihitung dalam WIB, fungsinya di `src/utils/date.util.ts`.
- Jangan `migrate reset`, `db push`, atau hapus data tanpa persetujuan.

## Cara kerja
- Jawab bahasa Indonesia santai. Pertanyaan bukan perintah, jawab tanpa mengubah kode.
- Ubah hanya yang diminta. File lain perlu berubah: jelaskan dan tanya dulu.
- Fitur baru: tunjukkan rencana endpoint dan perubahan schema, tunggu persetujuan.
- Tanya dulu (dengan pilihan dan rekomendasi) soal aturan bisnis, hapus data, biaya. Hal teknis standar putuskan sendiri lalu sebutkan.
- Jangan menebak, cek kode/log/database (hanya baca). Jangan tampilkan isi `.env`.
- Baca skill Prisma yang cocok sebelum setup, migrate, atau menulis query.

## Test
- Tiap fitur/perbaikan: kasus berhasil, validasi gagal, role salah, data milik orang lain. Nama test bahasa Indonesia.
- `*.test.ts` tanpa database. `*.db.test.ts` pakai database, dilewati tanpa `RUN_DB`; data uji berawalan `test-`, dibersihkan di `afterAll`.
- Sebelum selesai: `npx tsc --noEmit`, `npx eslint .`, `npm test`. Laporkan apa adanya.

## Git
- Jangan menjalankan `git add`, `commit`, atau `push`. Berikan perintahnya.
- Satu branch per fitur (`feat/...`, `fix/...`). `git add` per file, tanpa `.env`.
- Jangan menyebut Claude atau AI di commit, PR, dan pesan tim.

## Penutup tugas
Ringkasan sederhana, hasil tsc/lint/test, blok perintah commit, dan hal yang perlu dilakukan pemilik project.
