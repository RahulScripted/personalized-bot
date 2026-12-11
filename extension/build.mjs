import { rmSync, cpSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { build } from "esbuild";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
execSync("npx vite build", { stdio: "inherit" });
await build({
  entryPoints: { content: "src/content/index.tsx", background: "src/background/index.ts" },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome120",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  minify: true,
});
cpSync("public/manifest.json", "dist/manifest.json");
console.log("Built to extension/dist. Load it via chrome://extensions > Load unpacked.");
