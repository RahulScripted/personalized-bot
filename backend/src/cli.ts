import { readFileSync } from "node:fs";
import { answerQuestions } from "./answer.js";
import { specs } from "./providers/specs.js";
import { login } from "./providers/webProvider.js";

const [cmd, ...args] = process.argv.slice(2);

function flag(name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

if (cmd === "login") {
  const name = args[0] ?? "chatgpt";
  if (!specs[name]) throw new Error(`Unknown provider ${name}`);
  await login(specs[name]);
} else if (cmd === "ask") {
  const jd = readFileSync(flag("jd") ?? "data/jd.txt", "utf8");
  const resume = readFileSync(flag("resume") ?? "data/resume.txt", "utf8");
  const qFile = flag("questions");
  const questions = qFile
    ? readFileSync(qFile, "utf8").split("\n").map((s) => s.trim()).filter(Boolean)
    : args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
  if (!questions.length) throw new Error("Provide questions as arguments or --questions file");
  const results = await answerQuestions(jd, resume, questions);
  for (const r of results) {
    console.log(`\nQ: ${r.question}\nA (${r.provider})${r.requiresReview ? " [NEEDS REVIEW]" : ""}: ${r.answer}`);
  }
} else {
  console.log("Usage:\n  npm run login -- chatgpt|gemini|claude\n  npm run ask -- --jd data/jd.txt --resume data/resume.txt \"Why do you want to join us?\" \"Notice period?\"");
}
