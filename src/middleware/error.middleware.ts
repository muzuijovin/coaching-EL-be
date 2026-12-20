import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app.error";
import multer from "multer";
import { JsonWebTokenError } from "jsonwebtoken";

export const errorMiddleware = (
  error: unknown,
  _: Request,
  res: Response,
  __: NextFunction,
) => {
  console.log(error);

  // APPLICATION ERROR
  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      data: {},
    });
  }

  // FILE UPLOAD ERROR: Multer
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "File size exceeds 5 MB limit",
      data: {},
    });
  }

  // JWT ERROR: token tidak valid atau kedaluwarsa
  if (error instanceof JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Access token has expired"
          : "Invalid token",
      data: {},
    });
  }

  // BODY ERROR: dari express.json(), JSON rusak atau body kebesaran
  if (error instanceof Error && "type" in error) {
    if (error.type === "entity.parse.failed")
      return res.status(400).json({ success: false, message: "Invalid JSON body", data: {} });

    if (error.type === "entity.too.large")
      return res.status(413).json({ success: false, message: "Request body is too large", data: {} });
  }

  // INTERNAL SERVER ERROR
  return res.status(500).json({
    success: false,
    message: "Internal server error",
    data: {},
  });
};

// dipasang setelah semua route, artinya tidak ada path yang cocok
export const notFoundMiddleware = () => {
  throw new AppError(404, "Route not found");
};
