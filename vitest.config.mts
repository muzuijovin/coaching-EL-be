import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // nilai tetap, biar hasil test tidak tergantung isi .env
    env: { API_PREFIX: "/api", ALLOWED_ORIGINS: "http://localhost:3000, https://test-app.example" },
  },
});
