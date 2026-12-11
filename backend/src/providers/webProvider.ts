import { chromium, type BrowserContext, type Page } from "playwright";
import path from "node:path";
import { config } from "../config.js";
import type { ProviderSpec } from "./types.js";

export class ManualActionRequired extends Error {}

export async function openContext(name: string): Promise<BrowserContext> {
  return chromium.launchPersistentContext(path.resolve(config.profileDir, name), {
    headless: config.headless,
    viewport: { width: 1280, height: 900 },
  });
}

async function waitForInput(page: Page, spec: ProviderSpec, ms: number) {
  try {
    await page.locator(spec.input).first().waitFor({ state: "visible", timeout: ms });
    return true;
  } catch {
    return false;
  }
}

/** Opens the provider for you to sign in once; the session is saved in the profile dir. */
export async function login(spec: ProviderSpec) {
  const ctx = await openContext(spec.name);
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto(spec.url);
  console.log(`Sign in to ${spec.name} in the opened window. Complete any CAPTCHA/MFA yourself.`);
  console.log("Waiting up to 5 minutes for the chat box to appear...");
  const ok = await waitForInput(page, spec, 300_000);
  await ctx.close();
  console.log(ok ? `${spec.name}: session saved.` : `${spec.name}: chat box never appeared.`);
}

/** Pastes the prompt, waits for the reply to finish streaming, returns its text. */
export async function ask(spec: ProviderSpec, prompt: string): Promise<string> {
  const ctx = await openContext(spec.name);
  try {
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    await page.goto(spec.url, { waitUntil: "domcontentloaded" });

    if (!(await waitForInput(page, spec, 20_000))) {
      throw new ManualActionRequired(
        `${spec.name}: chat box not found (logged out, CAPTCHA, or changed layout). Run "npm run login -- ${spec.name}".`,
      );
    }

    const before = await page.locator(spec.reply).count();
    const input = page.locator(spec.input).first();
    await input.click();
    await input.fill(prompt);
    if (spec.send) {
      await page.locator(spec.send).first().click({ timeout: 10_000 });
    } else {
      await page.keyboard.press("Enter");
    }

    const deadline = Date.now() + config.timeoutMs;
    // wait for a new reply to appear
    while ((await page.locator(spec.reply).count()) <= before) {
      if (Date.now() > deadline) throw new Error(`${spec.name}: no reply within timeout`);
      await page.waitForTimeout(500);
    }
    // wait for generation to finish and text to stabilise
    let last = "";
    let stableTicks = 0;
    while (Date.now() < deadline) {
      await page.waitForTimeout(1000);
      const busy = await page.locator(spec.busy).count();
      const text = (await page.locator(spec.reply).last().innerText()).trim();
      stableTicks = !busy && text && text === last ? stableTicks + 1 : 0;
      last = text;
      if (stableTicks >= 2) return text;
    }
    throw new Error(`${spec.name}: reply did not finish within timeout`);
  } finally {
    await ctx.close();
  }
}
