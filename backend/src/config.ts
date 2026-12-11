import "dotenv/config";

export const config = {
  providers: (process.env.AI_PROVIDERS ?? "chatgpt").split(",").map((s) => s.trim()).filter(Boolean),
  profileDir: process.env.BROWSER_PROFILE_DIR ?? "./.browser-profiles",
  headless: process.env.HEADLESS === "true",
  timeoutMs: Number(process.env.ANSWER_TIMEOUT_SEC ?? 120) * 1000,
  maxWords: Number(process.env.MAX_ANSWER_WORDS ?? 80),
  urls: {
    chatgpt: process.env.CHATGPT_URL ?? "https://chatgpt.com/",
    gemini: process.env.GEMINI_URL ?? "https://gemini.google.com/app",
    claude: process.env.CLAUDE_URL ?? "https://claude.ai/new",
  } as Record<string, string>,
};
