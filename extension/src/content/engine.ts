import { getLearned, normalizeQuestion } from "../shared/storage";
import type { Profile } from "../shared/types";
import { hasCaptcha } from "./detect";
import { fillField } from "./fill";
import { isOpenQuestion, mapField, valueFor } from "./resolve";
import { scanFields, type FieldInfo } from "./scan";

export interface Outcome {
  filled: number;
  needsInput: { label: string; reason: string }[];
  manual: { label: string; reason: string }[];
  questions: FieldInfo[];
  captcha: boolean;
}

/** Layered resolver: profile fields, then previously approved answers. Open questions go to the AI step. */
export async function runAutofill(profile: Profile, log: (m: string) => void): Promise<Outcome> {
  const out: Outcome = { filled: 0, needsInput: [], manual: [], questions: [], captcha: hasCaptcha() };
  if (out.captcha) log("CAPTCHA detected. Solve it yourself; automation will not touch it.");
  const learned = await getLearned();

  for (const f of scanFields()) {
    const label = f.label || f.name || "(unlabelled field)";
    if (f.kind === "file") { out.manual.push({ label, reason: "Upload this file yourself (uploads come in a later phase)" }); continue; }
    if (f.kind === "checkbox") { out.manual.push({ label, reason: "Checkboxes and consents are left to you" }); continue; }
    if (f.kind === "radio") { out.manual.push({ label, reason: "Choose this option yourself" }); continue; }
    if ((f.el as HTMLInputElement).value && f.kind !== "select") continue; // never overwrite existing input

    const m = mapField(f);
    if (m && m.confidence >= 0.8) {
      const value = valueFor(m.key, profile);
      if (!value) { out.needsInput.push({ label, reason: `Add "${m.key}" to your profile` }); continue; }
      if (await fillField(f, value)) { out.filled++; log(`Filled "${label}"`); }
      else out.needsInput.push({ label, reason: "Site did not accept the value" });
      continue;
    }
    if (m) { out.needsInput.push({ label, reason: "Low-confidence match, please fill manually" }); continue; }

    if (isOpenQuestion(f)) {
      const saved = learned[normalizeQuestion(label)];
      if (saved && (await fillField(f, saved))) { out.filled++; log(`Filled "${label}" from your saved answer`); }
      else out.questions.push(f);
      continue;
    }
    out.needsInput.push({ label, reason: "Unrecognised field" });
  }
  return out;
}
