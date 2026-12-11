const FINAL = /\b(submit|send|finali[sz]e|confirm|certify|agree|accept|declare|apply now|complete (application|registration))\b/i;
const NAV = /^(next|continue|save (and|&) continue|proceed)\b/i;

function textOf(el: HTMLElement): string {
  return [el.textContent, (el as HTMLInputElement).value, el.getAttribute("aria-label"), el.title]
    .filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

/** True for any control that could submit, send, finalise or certify an application. */
export function isSubmitLike(el: HTMLElement): boolean {
  const text = textOf(el);
  if (FINAL.test(text)) return true;
  const type = (el as HTMLButtonElement).type;
  if (type === "submit" && !NAV.test(text)) return true;
  return false;
}

/** The only way automation may click a page button. Throws on anything final. */
export function safeClick(el: HTMLElement) {
  if (isSubmitLike(el)) throw new Error(`Blocked: "${textOf(el)}" looks like a final submit control`);
  el.click();
}
