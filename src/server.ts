import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { corsOptions } from "./config/cors.config";
import { errorMiddleware, notFoundMiddleware } from "./middleware/error.middleware";

// ======================= IMPORT ROUTER ========================
// contoh: import { authRouter } from "./features/auths/auth.route";
// ===================== END IMPORT ROUTER ======================

const PORT: number = Number(process.env.PORT) || 8000;
const API_PREFIX: string = process.env.API_PREFIX || "/api";
const app = express();

// helmet paling atas: tambah header keamanan HTTP & sembunyikan X-Powered-By
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// cek server hidup
app.get(`${API_PREFIX}/health`, (_req, res) => {
  res.status(200).json({ success: true, message: "Server is running", data: {} });
});

// =========================== ROUTES ===========================
// contoh: app.use(`${API_PREFIX}/auths`, authRouter);
// ========================= END ROUTES =========================

// dua middleware ini harus tetap paling bawah, setelah semua route
app.use(notFoundMiddleware);
app.use(errorMiddleware);

// listen hanya kalau file ini yang dijalankan, biar import dari test tidak ikut membuka port
if (require.main === module) {
  app.listen(PORT, (error) => {
    // misalnya port sudah dipakai, jangan sampai terlihat seolah berhasil jalan
    if (error) throw error;

    console.log(`Server running on http://localhost:${PORT}${API_PREFIX}`);
  });
}

export default app;
