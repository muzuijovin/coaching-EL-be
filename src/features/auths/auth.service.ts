import { prisma } from "../../config/prisma-client.config";
import { ACCESS_TOKEN_TTL, EMAIL_RESEND_COOLDOWN_MS, EMAIL_TOKEN_TTL_MS, REFRESH_TOKEN_TTL } from "../../constants/auth.constant";
import { AppError } from "../../errors/app.error";
import { Prisma, TokenType, User } from "../../generated/prisma/client";
import { Bcrypt } from "../../lib/bcrypt.lib";
import { Jwt } from "../../lib/jwt.lib";
import transporter from "../../lib/transporter.lib";
import { resetPasswordTemplate, verifyEmailTemplate } from "../../templates/auth-email.template";
import { createEmailToken, hashToken } from "../../utils/token.util";
import {
  ForgotPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResetPasswordSchema,
  VerifyEmailSchema,
} from "../../validators/auth.validator";

// kolom yang aman dikirim ke frontend: tanpa password, tokenVersion, googleId, dan deletedAt
const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  phone: true,
  avatarUrl: true,
  emailVerifiedAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

const SESSION_EXPIRED = "Session has expired, please log in again";

type Tx = Prisma.TransactionClient;
type Recipient = { name: string; email: string };
type EmailBody = { subject: string; html: string };
type TokenOwner = Pick<User, "id" | "role" | "tokenVersion">;
type RefreshPayload = { id: string; tokenVersion: number };

// secret kosong itu salah setting server, jadi biarkan jadi 500, bukan 401
function readSecret(key: "JWT_SECRET_KEY" | "JWT_REFRESH_SECRET_KEY") {
  const secret = process.env[key];

  if (!secret) throw new Error(`${key} is not set`);

  return secret;
}

// email sudah dipakai, termasuk akun yang sudah dihapus
function rethrowDuplicateEmail(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new AppError(409, "Email is already registered");
  }

  throw error;
}

export class AuthService {
  // ANG-07: user & token verifikasi harus tersimpan barengan, email dikirim setelahnya
  static async register({ body }: RegisterSchema) {
    const password = await Bcrypt.hashPassword(body.password);

    const { user, token } = await prisma
      .$transaction(async (tx) => {
        const user = await tx.user.create({ data: { ...body, password }, select: PUBLIC_USER_SELECT });
        const token = await this.issueToken(tx, user.id, "EMAIL_VERIFICATION");

        return { user, token };
      })
      .catch(rethrowDuplicateEmail);

    await this.sendVerification(user, token);

    return { user };
  }

  // ANG-08
  static async login({ body }: LoginSchema) {
    const found = await prisma.user.findFirst({
      where: { email: body.email, deletedAt: null },
      select: { ...PUBLIC_USER_SELECT, password: true, tokenVersion: true },
    });
    const isMatch = found?.password ? await Bcrypt.comparePassword(body.password, found.password) : false;

    // email tidak ada, akun Google tanpa password, atau password salah: pesannya sama biar tidak bocor email mana yang terdaftar
    if (!found || !isMatch) throw new AppError(401, "Invalid email or password");

    const { password, tokenVersion, ...user } = found;
    const tokens = await this.buildTokens({ id: user.id, role: user.role, tokenVersion });

    return { user, ...tokens };
  }

  // tokenVersion dicek di sini, bukan di tiap request, jadi sesi yang dicabut mati paling lambat 15 menit
  static async refresh(refreshToken: string | undefined) {
    const payload = await this.verifyRefreshToken(refreshToken);
    const user = await prisma.user.findFirst({ where: { id: payload.id, deletedAt: null } });

    if (!user || user.tokenVersion !== payload.tokenVersion) throw new AppError(401, SESSION_EXPIRED);

    return { accessToken: await this.buildAccessToken(user) };
  }

  static async getMe(userId: string) {
    const user = await prisma.user.findFirst({ where: { id: userId, deletedAt: null }, select: PUBLIC_USER_SELECT });

    if (!user) throw new AppError(404, "User not found");

    return { user };
  }

  static async verifyRefreshToken(refreshToken: string | undefined) {
    const secret = readSecret("JWT_REFRESH_SECRET_KEY");

    if (!refreshToken) throw new AppError(401, SESSION_EXPIRED);

    try {
      return (await Jwt.verify(refreshToken, secret)) as RefreshPayload;
    } catch {
      throw new AppError(401, SESSION_EXPIRED);
    }
  }

  static async buildAccessToken({ id, role }: TokenOwner) {
    return await Jwt.generate({ id, role }, readSecret("JWT_SECRET_KEY"), { expiresIn: ACCESS_TOKEN_TTL });
  }

  static async buildTokens(owner: TokenOwner) {
    const refreshPayload: RefreshPayload = { id: owner.id, tokenVersion: owner.tokenVersion };
    const [accessToken, refreshToken] = await Promise.all([
      this.buildAccessToken(owner),
      Jwt.generate(refreshPayload, readSecret("JWT_REFRESH_SECRET_KEY"), { expiresIn: REFRESH_TOKEN_TTL }),
    ]);

    return { accessToken, refreshToken };
  }

  // ANG-09: verifikasi email & lupa password lewat link sekali pakai
  static async verifyEmail({ body }: VerifyEmailSchema) {
    await prisma.$transaction(async (tx) => {
      const { userId } = await this.consumeToken(tx, body.token, "EMAIL_VERIFICATION");

      await tx.user.updateMany({ where: { id: userId, emailVerifiedAt: null }, data: { emailVerifiedAt: new Date() } });
    });
  }

  static async resendVerification(userId: string) {
    const user = await prisma.user.findFirst({ where: { id: userId, deletedAt: null } });

    if (!user) throw new AppError(404, "User not found");
    if (user.emailVerifiedAt) throw new AppError(409, "Email is already verified");
    if (await this.isInCooldown(userId, "EMAIL_VERIFICATION")) {
      throw new AppError(400, "Please wait a minute before requesting another email");
    }

    const token = await prisma.$transaction((tx) => this.issueToken(tx, userId, "EMAIL_VERIFICATION"));

    await this.sendVerification(user, token);
  }

  // selalu dianggap sukses walau email tidak terdaftar, biar orang tidak bisa mengecek email mana yang punya akun
  static async forgotPassword({ body }: ForgotPasswordSchema) {
    const user = await prisma.user.findFirst({ where: { email: body.email, deletedAt: null } });

    if (!user || (await this.isInCooldown(user.id, "PASSWORD_RESET"))) return;

    const token = await prisma.$transaction((tx) => this.issueToken(tx, user.id, "PASSWORD_RESET"));

    await this.send(user, resetPasswordTemplate({ name: user.name, url: this.buildLink("/reset-password", token) }));
  }

  static async resetPassword({ body }: ResetPasswordSchema) {
    const password = await Bcrypt.hashPassword(body.password);

    await prisma.$transaction(async (tx) => {
      const { userId } = await this.consumeToken(tx, body.token, "PASSWORD_RESET");

      // tokenVersion naik = refresh token lama ditolak, sesi di perangkat lain ikut logout
      await tx.user.update({ where: { id: userId }, data: { password, tokenVersion: { increment: 1 } } });
    });
  }

  // link lama yang belum dipakai dimatikan, jadi cuma link terbaru yang berlaku
  static async issueToken(tx: Tx, userId: string, type: TokenType) {
    const { token, tokenHash } = createEmailToken();
    const expiresAt = new Date(Date.now() + EMAIL_TOKEN_TTL_MS[type]);

    await tx.verificationToken.updateMany({ where: { userId, type, usedAt: null }, data: { usedAt: new Date() } });
    await tx.verificationToken.create({ data: { userId, type, tokenHash, expiresAt } });

    return token;
  }

  // update bersyarat: token yang sudah dipakai atau kedaluwarsa count nya 0, aman dari klik dobel
  static async consumeToken(tx: Tx, token: string, type: TokenType) {
    const tokenHash = hashToken(token);
    const { count } = await tx.verificationToken.updateMany({
      where: { tokenHash, type, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });

    if (count === 0) throw new AppError(400, "Link is invalid or has expired");

    return await tx.verificationToken.findUniqueOrThrow({ where: { tokenHash } });
  }

  static async isInCooldown(userId: string, type: TokenType) {
    const latest = await prisma.verificationToken.findFirst({ where: { userId, type }, orderBy: { createdAt: "desc" } });

    return !!latest && Date.now() - latest.createdAt.getTime() < EMAIL_RESEND_COOLDOWN_MS;
  }

  static async sendVerification(user: Recipient, token: string) {
    await this.send(user, verifyEmailTemplate({ name: user.name, url: this.buildLink("/verify-email", token) }));
  }

  static buildLink(path: string, token: string) {
    return `${process.env.FRONTEND_URL || "http://localhost:3000"}${path}?token=${token}`;
  }

  // gagal kirim email tidak menggagalkan proses utama, cukup dicatat; user bisa minta kirim ulang
  static async send(to: Recipient, { subject, html }: EmailBody) {
    const from = `"Dahuman Carpenter" <${process.env.NODEMAILER_EMAIL}>`;

    await transporter
      .sendMail({ from, to: to.email, subject, html })
      .catch((error: unknown) => console.error("Failed to send email:", error instanceof Error ? error.message : error));
  }
}
