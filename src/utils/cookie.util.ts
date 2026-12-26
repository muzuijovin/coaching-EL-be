import { CookieOptions, Response } from "express";
import { ACCESS_TOKEN_MAX_AGE_MS, REFRESH_TOKEN_MAX_AGE_MS } from "../constants/auth.constant";

const isProduction = process.env.NODE_ENV === "production";

// di production FE & BE beda domain, cookie cuma ikut terkirim kalau sameSite none + secure
const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const accessOptions: CookieOptions = { ...baseOptions, path: "/" };

// refresh token cuma dikirim browser ke endpoint auth, tidak ikut ke semua request
const refreshOptions: CookieOptions = { ...baseOptions, path: `${process.env.API_PREFIX || "/api"}/auths` };

type AuthTokens = { accessToken: string; refreshToken?: string };

export function setAuthCookies(res: Response, { accessToken, refreshToken }: AuthTokens) {
  res.cookie("accessToken", accessToken, { ...accessOptions, maxAge: ACCESS_TOKEN_MAX_AGE_MS });

  if (refreshToken) res.cookie("refreshToken", refreshToken, { ...refreshOptions, maxAge: REFRESH_TOKEN_MAX_AGE_MS });
}

// opsi harus sama dengan saat dipasang, kalau path beda browser tidak menghapusnya
export function clearAuthCookies(res: Response) {
  res.clearCookie("accessToken", accessOptions);
  res.clearCookie("refreshToken", refreshOptions);
}
