import "dotenv/config";
import express from "express";
import { z } from "zod";
import { answerQuestions } from "./answer.js";

const token = process.env.LOCAL_API_TOKEN ?? "";
if (token.length < 24 || token.startsWith("generate-")) {
  console.error("Set LOCAL_API_TOKEN (24+ chars) in backend/.env");
  process.exit(1);
}

const Body = z.object({
  jd: z.string().max(20_000),
  resume: z.string().min(20).max(30_000),
  questions: z.array(z.string().min(1).max(500)).min(1).max(15),
});

// One browser profile can only be open once, so run requests one at a time.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
};

const app = express();
app.use(express.json({ limit: "200kb" }));
app.use((req, res, next) => {
  if (req.headers["x-applypilot-token"] !== token) return void res.status(401).json({ error: "unauthorized" });
  next();
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/answers", async (req, res) => {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "invalid body", details: parsed.error.issues });
  try {
    const { jd, resume, questions } = parsed.data;
    res.json({ results: await serial(() => answerQuestions(jd, resume, questions)) });
  } catch (e) {
    res.status(502).json({ error: (e as Error).message });
  }
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, "127.0.0.1", () => console.log(`ApplyPilot backend on http://127.0.0.1:${port}`));
