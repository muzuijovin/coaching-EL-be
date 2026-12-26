const BRAND = "Dahuman Carpenter";

// nama diketik user sendiri, jadi di-escape biar tidak bisa menyisipkan HTML ke email
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

type EmailContent = { name: string; url: string };

function buildLayout({ name, url }: EmailContent, lines: { intro: string; button: string; note: string }) {
  return `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1f2937">
  <h2 style="color:#1d4ed8">${BRAND}</h2>
  <p>Halo ${escapeHtml(name)},</p>
  <p>${lines.intro}</p>
  <p><a href="${url}" style="display:inline-block;background:#facc15;color:#1f2937;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">${lines.button}</a></p>
  <p style="font-size:13px;color:#6b7280">${lines.note}</p>
  <p style="font-size:13px;color:#6b7280">Kalau tombol tidak bisa diklik, buka link ini: ${url}</p>
</div>`;
}

export function verifyEmailTemplate(content: EmailContent) {
  return {
    subject: `Verifikasi email akun ${BRAND}`,
    html: buildLayout(content, {
      intro: "Terima kasih sudah mendaftar. Klik tombol di bawah untuk memverifikasi email kamu.",
      button: "Verifikasi email",
      note: "Link ini berlaku 24 jam. Abaikan email ini kalau kamu tidak merasa mendaftar.",
    }),
  };
}

export function resetPasswordTemplate(content: EmailContent) {
  return {
    subject: `Reset password akun ${BRAND}`,
    html: buildLayout(content, {
      intro: "Kami menerima permintaan reset password untuk akun kamu. Klik tombol di bawah untuk membuat password baru.",
      button: "Buat password baru",
      note: "Link ini berlaku 1 jam dan hanya bisa dipakai sekali. Abaikan email ini kalau kamu tidak memintanya.",
    }),
  };
}
