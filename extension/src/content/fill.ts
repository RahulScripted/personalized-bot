import type { FieldInfo } from "./scan";
import { pickOption } from "./resolve";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sets a value so React/Vue controlled inputs notice it. */
export function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
    : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));
}

/** Fills one field and confirms the page kept the value. */
export async function fillField(f: FieldInfo, value: string): Promise<boolean> {
  const el = f.el;
  if (f.kind === "select") {
    const opt = pickOption(f.options, value);
    if (!opt) return false;
    const sel = el as HTMLSelectElement;
    const match = Array.from(sel.options).find((o) => o.text.trim() === opt);
    if (!match) return false;
    setNativeValue(sel, match.value);
    await wait(50);
    return sel.value === match.value;
  }
  if (f.kind !== "text" && f.kind !== "textarea") return false;
  const v = f.maxLength ? value.slice(0, f.maxLength) : value;
  (el as HTMLElement).focus();
  setNativeValue(el, v);
  await wait(50);
  return el.value === v;
}
