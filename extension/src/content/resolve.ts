import type { Profile, ProfileKey } from "../shared/types";
import type { FieldInfo } from "./scan";

type Rule = [ProfileKey | "fullName", RegExp];
// Most specific first.
const RULES: Rule[] = [
  ["currentSalary", /current\s*(ctc|salary|compensation|pay)|present\s*(ctc|salary)/i],
  ["expectedSalary", /expected\s*(ctc|salary|compensation|pay)|salary\s*expectation|desired\s*(salary|ctc)/i],
  ["noticePeriod", /notice\s*period|how soon.*join|availab\w+ to (join|start)/i],
  ["totalExperience", /(total|overall)\s*(work\s*)?experience|years?\s*of\s*(work\s*|professional\s*)?experience/i],
  ["currentCompany", /current\s*(company|employer|organi[sz]ation)/i],
  ["currentTitle", /current\s*(title|designation|role|position)/i],
  ["firstName", /\b(first|given)\s*name\b/i],
  ["lastName", /\b(last|family|sur)\s*name\b/i],
  ["email", /e-?mail/i],
  ["phone", /phone|mobile|telephone|contact\s*number/i],
  ["linkedin", /linkedin/i],
  ["github", /github/i],
  ["portfolio", /portfolio|personal\s*(site|website|url)|website/i],
  ["city", /current\s*(city|location)|\bcity\b/i],
  ["fullName", /^(your\s*|full\s*|legal\s*)?name$|full\s*name/i],
];
const AUTOCOMPLETE: Record<string, ProfileKey | "fullName"> = {
  "given-name": "firstName", "family-name": "lastName", email: "email", tel: "phone", name: "fullName",
  "address-level2": "city", organization: "currentCompany", "organization-title": "currentTitle",
};

export interface Mapping { key: ProfileKey | "fullName"; confidence: number }

export function mapField(f: Pick<FieldInfo, "label" | "name" | "placeholder" | "autocomplete">): Mapping | null {
  const ac = AUTOCOMPLETE[f.autocomplete.toLowerCase()];
  if (ac) return { key: ac, confidence: 0.95 };
  for (const [key, re] of RULES) if (re.test(f.label)) return { key, confidence: 0.85 };
  const weak = `${f.name} ${f.placeholder}`.replace(/[_-]/g, " ");
  for (const [key, re] of RULES) if (re.test(weak)) return { key, confidence: 0.7 };
  return null;
}

export function valueFor(key: ProfileKey | "fullName", p: Profile): string {
  return key === "fullName" ? `${p.firstName} ${p.lastName}`.trim() : p[key];
}

/** Picks an option only on an exact or whole-text match, never a guess. */
export function pickOption(options: string[], value: string): string | null {
  const v = value.trim().toLowerCase();
  if (!v) return null;
  const real = options.filter((o) => o && !/^(select|choose|--)/i.test(o));
  return real.find((o) => o.toLowerCase() === v) ?? real.find((o) => o.toLowerCase().includes(v) && v.length >= 3) ?? null;
}

/** Open-ended question that is worth sending to the AI. */
export function isOpenQuestion(f: FieldInfo): boolean {
  if (f.maxLength && f.maxLength < 30) return false;
  return f.kind === "textarea" || (f.kind === "text" && (f.label.length > 40 || f.label.endsWith("?")));
}
