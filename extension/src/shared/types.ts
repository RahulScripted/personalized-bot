export const PROFILE_FIELDS = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["city", "Current city"],
  ["linkedin", "LinkedIn URL"],
  ["github", "GitHub URL"],
  ["portfolio", "Portfolio URL"],
  ["currentCompany", "Current company"],
  ["currentTitle", "Current designation"],
  ["totalExperience", "Total experience (years)"],
  ["currentSalary", "Current CTC"],
  ["expectedSalary", "Expected CTC"],
  ["noticePeriod", "Notice period"],
] as const;

export type ProfileKey = (typeof PROFILE_FIELDS)[number][0];
export type Profile = Record<ProfileKey, string> & { resumeText: string };

export const emptyProfile = (): Profile => ({
  ...(Object.fromEntries(PROFILE_FIELDS.map(([k]) => [k, ""])) as Record<ProfileKey, string>),
  resumeText: "",
});

export interface Settings {
  enabled: boolean;
  backendUrl: string;
  token: string;
}
export const defaultSettings: Settings = { enabled: true, backendUrl: "http://127.0.0.1:8787", token: "" };

export interface AnswerResult {
  question: string;
  answer: string;
  requiresReview: boolean;
  provider: string;
}

export type BgRequest =
  | { type: "HEALTH" }
  | { type: "ANSWERS"; jd: string; resume: string; questions: string[] };
export type BgResponse =
  | { ok: true; results?: AnswerResult[] }
  | { ok: false; error: string };
