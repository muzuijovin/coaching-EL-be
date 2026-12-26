// ANG-08: access token pendek biar sesi yang dicabut cepat mati, refresh token yang bikin user tetap login
export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL = "7d";
export const ACCESS_TOKEN_MAX_AGE_MS = 15 * 60 * 1000;
export const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

// ANG-09: masa berlaku link di email
export const EMAIL_TOKEN_TTL_MS = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000,
  PASSWORD_RESET: 60 * 60 * 1000,
} as const;

// jeda minimal antar email biar tombol "kirim ulang" tidak bisa dipakai buat spam
export const EMAIL_RESEND_COOLDOWN_MS = 60 * 1000;
