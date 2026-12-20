import { CorsOptions } from "cors";
import "dotenv/config";

// Daftar origin FE yang diizinkan, dari .env
// contoh: ALLOWED_ORIGINS=http://localhost:3000,https://app.example.com
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

// cors untuk menyelaraskan port yang berbeda antara fe dan be
export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    // Request tanpa origin (Postman, curl, server-to-server) tetap diizinkan
    if (!origin) return callback(null, true);

    if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  // wajib true karena FE pakai axios withCredentials: true, kalau tidak browser memblokir response nya
  credentials: true,
};
