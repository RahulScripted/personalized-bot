const ATS_HOSTS = [
  "greenhouse.io", "lever.co", "myworkdayjobs.com", "workday.com", "ashbyhq.com", "smartrecruiters.com",
  "naukri.com", "wellfound.com", "indeed.com", "linkedin.com", "icims.com", "jobvite.com", "bamboohr.com",
  "recruitee.com", "workable.com", "breezy.hr", "taleo.net", "successfactors.com",
];
const CONTEXT = /career|job|apply|application|position|opening|vacanc|hiring|recruit/i;

export function visible(el: Element): boolean {
  const h = el as HTMLElement;
  if (h.hidden) return false;
  const s = getComputedStyle(h);
  return s.display !== "none" && s.visibility !== "hidden" && (h as HTMLInputElement).type !== "hidden";
}

export interface Detection { detected: boolean; reason: string }

export function detectApplicationPage(doc: Document = document, loc: Location = location): Detection {
  const fields = Array.from(doc.querySelectorAll("input, textarea, select")).filter((e) => {
    const t = (e as HTMLInputElement).type;
    return t !== "hidden" && t !== "search" && t !== "password" && visible(e);
  });
  const hasFile = fields.some((e) => (e as HTMLInputElement).type === "file");
  const textLike = fields.filter((e) => ["text", "email", "tel", "textarea", ""].includes((e as HTMLInputElement).type) || e.tagName === "TEXTAREA");
  const atsHost = ATS_HOSTS.some((h) => loc.hostname === h || loc.hostname.endsWith("." + h));
  const ctx = CONTEXT.test(loc.href) || CONTEXT.test(doc.title);

  if (atsHost && fields.length >= 2) return { detected: true, reason: "known job platform with a form" };
  if (textLike.length >= 3 && (hasFile || ctx)) return { detected: true, reason: "application-like form" };
  return { detected: false, reason: "no application form" };
}

/** Best-effort job description text, capped. Treated as untrusted data. */
export function extractJobText(doc: Document = document): string {
  const sel = '[class*="description" i], [id*="description" i], [class*="job-details" i], main, article';
  let best = "";
  doc.querySelectorAll(sel).forEach((el) => {
    const t = (el as HTMLElement).innerText?.trim() ?? "";
    if (t.length > best.length && t.length < 20_000) best = t;
  });
  return `${doc.title}\n${best || doc.body.innerText}`.slice(0, 6000);
}

export function hasCaptcha(doc: Document = document): boolean {
  return !!doc.querySelector('iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha, .cf-turnstile');
}
