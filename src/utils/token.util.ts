import crypto from "crypto";

// yang disimpan di database cuma hash nya, jadi kalau database bocor link di email tetap tidak bisa dipakai
export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createEmailToken() {
  const token = crypto.randomBytes(32).toString("hex");

  return { token, tokenHash: hashToken(token) };
}
