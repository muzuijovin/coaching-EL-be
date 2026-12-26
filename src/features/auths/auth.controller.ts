import { Request, Response } from "express";
import { clearAuthCookies, setAuthCookies } from "../../utils/cookie.util";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../../validators/auth.validator";
import { validate } from "../../validators/validate";
import { AuthService } from "./auth.service";

export class AuthController {
  static async register(req: Request, res: Response) {
    const { body } = validate(registerSchema, { body: req.body });

    const { user } = await AuthService.register({ body });

    res
      .status(201)
      .json({
        success: true,
        message: "Registration successful, please check your email",
        data: user,
      });
  }

  static async login(req: Request, res: Response) {
    const { body } = validate(loginSchema, { body: req.body });

    const { user, accessToken, refreshToken } = await AuthService.login({
      body,
    });

    setAuthCookies(res, { accessToken, refreshToken });
    res
      .status(200)
      .json({ success: true, message: "Login successful", data: user });
  }

  static async refresh(req: Request, res: Response) {
    const { cookies } = validate(refreshSchema, { cookies: req.cookies ?? {} });

    const { accessToken } = await AuthService.refresh(cookies.refreshToken);

    setAuthCookies(res, { accessToken });
    res
      .status(200)
      .json({ success: true, message: "Session refreshed", data: {} });
  }

  static async logout(_req: Request, res: Response) {
    clearAuthCookies(res);
    res
      .status(200)
      .json({ success: true, message: "Logout successful", data: {} });
  }

  static async me(_req: Request, res: Response) {
    // id user yang login, diisi authenticate middleware dari token
    const { payload } = res.locals;

    const { user } = await AuthService.getMe(payload.id);

    res
      .status(200)
      .json({
        success: true,
        message: "Profile retrieved successfully",
        data: user,
      });
  }

  static async verifyEmail(req: Request, res: Response) {
    const { body } = validate(verifyEmailSchema, { body: req.body });

    await AuthService.verifyEmail({ body });

    res
      .status(200)
      .json({
        success: true,
        message: "Email verified successfully",
        data: {},
      });
  }

  static async resendVerification(_req: Request, res: Response) {
    const { payload } = res.locals;

    await AuthService.resendVerification(payload.id);

    res
      .status(200)
      .json({ success: true, message: "Verification email sent", data: {} });
  }

  static async forgotPassword(req: Request, res: Response) {
    const { body } = validate(forgotPasswordSchema, { body: req.body });

    await AuthService.forgotPassword({ body });

    res
      .status(200)
      .json({
        success: true,
        message: "If the email is registered, a reset link has been sent",
        data: {},
      });
  }

  static async resetPassword(req: Request, res: Response) {
    const { body } = validate(resetPasswordSchema, { body: req.body });

    await AuthService.resetPassword({ body });

    // semua sesi lama sudah dicabut, jadi cookie di perangkat ini ikut dibersihkan
    clearAuthCookies(res);
    res
      .status(200)
      .json({
        success: true,
        message: "Password has been reset, please log in again",
        data: {},
      });
  }
}
