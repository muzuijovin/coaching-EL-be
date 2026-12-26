import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist", "src/generated", ".agents", ".claude", ".windsurf"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // awalan _ = sengaja tidak dipakai; ignoreRestSiblings biar { password, ...user } boleh dipakai buat membuang kolom
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", ignoreRestSiblings: true }],
      "max-lines": ["error", 300],
    },
  },
]);
