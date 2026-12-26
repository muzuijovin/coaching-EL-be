import * as z from "zod";

const name = z
  .string({ message: "Name is required" })
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must be at most 100 characters");

const email = z
  .string({ message: "Email is required" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: "Invalid email" }));

// bcrypt cuma membaca 72 byte pertama, sisanya diabaikan diam-diam
const newPassword = z
  .string({ message: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

// 08xx, +628xx, dan 628xx disimpan seragam jadi 628xx biar link wa.me langsung jalan
const phone = z
  .string({ message: "WhatsApp number is required" })
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+/, "").replace(/^0/, "62"))
  .pipe(z.string().regex(/^628\d{7,11}$/, "Invalid WhatsApp number"));

const token = z.string({ message: "Token is required" }).trim().min(1, "Token is required").max(200, "Invalid token");

export const registerSchema = z.object({
  body: z.object({ name, email, password: newPassword, phone }),
});

// saat login aturan password tidak dicek ulang, cukup wajib diisi
export const loginSchema = z.object({
  body: z.object({ email, password: z.string({ message: "Password is required" }).min(1, "Password is required") }),
});

export const refreshSchema = z.object({
  cookies: z.object({ refreshToken: z.string().optional() }),
});

export const verifyEmailSchema = z.object({ body: z.object({ token }) });

export const forgotPasswordSchema = z.object({ body: z.object({ email }) });

export const resetPasswordSchema = z.object({ body: z.object({ token, password: newPassword }) });

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
export type VerifyEmailSchema = z.infer<typeof verifyEmailSchema>;
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
