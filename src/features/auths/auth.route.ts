import { Router } from "express";
import { authenticate } from "../../middleware/auths.middleware";
import { AuthController } from "./auth.controller";

export const authRouter = Router();

// ANG-07: daftar akun customer baru
authRouter.post("/register", AuthController.register);

// ANG-08: login pakai cookie accessToken + refreshToken
authRouter.post("/login", AuthController.login);
authRouter.post("/refresh", AuthController.refresh);
authRouter.post("/logout", AuthController.logout);
authRouter.get("/me", authenticate, AuthController.me);

// ANG-09: link verifikasi & reset password dari email
authRouter.post("/verify-email", AuthController.verifyEmail);
authRouter.post("/resend-verification", authenticate, AuthController.resendVerification);
authRouter.post("/forgot-password", AuthController.forgotPassword);
authRouter.post("/reset-password", AuthController.resetPassword);
