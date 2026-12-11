import { config } from "./config.js";
import { buildPrompt, parseNumbered } from "./prompt.js";
import { specs } from "./providers/specs.js";
import { ask } from "./providers/webProvider.js";

export interface AnswerResult {
  question: string;
  answer: string;
  requiresReview: boolean;
  provider: string;
}

/** Tries each configured provider in order; first one that responds wins. */
export async function answerQuestions(jd: string, resume: string, questions: string[]): Promise<AnswerResult[]> {
  const prompt = buildPrompt(jd, resume, questions);
  const errors: string[] = [];
  for (const name of config.providers) {
    const spec = specs[name];
    if (!spec) {
      errors.push(`${name}: unknown provider`);
      continue;
    }
    try {
      const reply = await ask(spec, prompt);
      const answers = parseNumbered(reply, questions.length);
      return questions.map((question, i) => ({
        question,
        answer: answers[i],
        requiresReview: !answers[i] || answers[i].startsWith("NEEDS_INPUT"),
        provider: name,
      }));
    } catch (e) {
      errors.push(`${name}: ${(e as Error).message}`);
    }
  }
  throw new Error(`All providers failed:\n${errors.join("\n")}`);
}
