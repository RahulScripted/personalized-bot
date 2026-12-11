import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  root: "popup",
  base: "./",
  plugins: [react(), tailwind()],
  build: { outDir: "../dist", emptyOutDir: false },
  test: { root: ".", environment: "jsdom", globals: true, include: ["src/**/*.test.ts"] },
});
