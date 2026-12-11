import { defaultSettings, emptyProfile, type Profile, type Settings } from "./types";

export async function getProfile(): Promise<Profile> {
  const { profile } = await chrome.storage.local.get("profile");
  return { ...emptyProfile(), ...(profile ?? {}) };
}
export const setProfile = (profile: Profile) => chrome.storage.local.set({ profile });

export async function getSettings(): Promise<Settings> {
  const { settings } = await chrome.storage.local.get("settings");
  return { ...defaultSettings, ...(settings ?? {}) };
}
export const setSettings = (settings: Settings) => chrome.storage.local.set({ settings });

/** Answers the user approved earlier, keyed by normalised question text. */
export const normalizeQuestion = (q: string) => q.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

export async function getLearned(): Promise<Record<string, string>> {
  const { learned } = await chrome.storage.local.get("learned");
  return (learned ?? {}) as Record<string, string>;
}
export async function saveLearned(question: string, answer: string) {
  const learned = await getLearned();
  learned[normalizeQuestion(question)] = answer;
  await chrome.storage.local.set({ learned });
}
