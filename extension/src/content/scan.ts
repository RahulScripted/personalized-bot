import { visible } from "./detect";

export type FieldKind = "text" | "textarea" | "select" | "radio" | "checkbox" | "file";

export interface FieldInfo {
  kind: FieldKind;
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  label: string;
  name: string;
  placeholder: string;
  autocomplete: string;
  required: boolean;
  maxLength: number;
  options: string[];
}

const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").replace(/\*/g, "").trim();

export function labelFor(el: HTMLElement): string {
  const aria = el.getAttribute("aria-label");
  if (aria) return clean(aria);
  const by = el.getAttribute("aria-labelledby");
  if (by) {
    const t = by.split(/\s+/).map((id) => document.getElementById(id)?.textContent).join(" ");
    if (clean(t)) return clean(t);
  }
  if (el.id) {
    const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (l && clean(l.textContent)) return clean(l.textContent);
  }
  const wrap = el.closest("label");
  if (wrap && clean(wrap.textContent)) return clean(wrap.textContent);
  const legend = el.closest("fieldset")?.querySelector("legend");
  if (legend && clean(legend.textContent)) return clean(legend.textContent);
  // nearest preceding text inside the same field container
  const box = el.parentElement?.closest("div, li, p, section") as HTMLElement | null;
  const heading = box?.querySelector("label, legend, h3, h4, span, p");
  return clean(heading?.textContent) || clean((el as HTMLInputElement).placeholder) || clean(el.getAttribute("name"));
}

export function scanFields(root: ParentNode = document): FieldInfo[] {
  const out: FieldInfo[] = [];
  const seenRadio = new Set<string>();
  root.querySelectorAll("input, textarea, select").forEach((node) => {
    const el = node as HTMLInputElement;
    if (!visible(el) && el.type !== "file") return;
    if (el.disabled || el.readOnly) return;
    if (["hidden", "password", "submit", "button", "reset", "image", "search"].includes(el.type)) return;

    let kind: FieldKind = "text";
    if (el.tagName === "TEXTAREA") kind = "textarea";
    else if (el.tagName === "SELECT") kind = "select";
    else if (el.type === "radio") kind = "radio";
    else if (el.type === "checkbox") kind = "checkbox";
    else if (el.type === "file") kind = "file";

    if (kind === "radio") {
      const key = el.name || labelFor(el);
      if (seenRadio.has(key)) return;
      seenRadio.add(key);
    }
    const label = kind === "radio" ? clean(el.closest("fieldset")?.querySelector("legend")?.textContent) || labelFor(el) : labelFor(el);
    out.push({
      kind, el, label, name: el.name ?? "", placeholder: el.placeholder ?? "",
      autocomplete: el.autocomplete ?? "",
      required: el.required || el.getAttribute("aria-required") === "true",
      maxLength: el.maxLength > 0 ? el.maxLength : 0,
      options: kind === "select" ? Array.from((el as unknown as HTMLSelectElement).options).map((o) => o.text.trim()) : [],
    });
  });
  return out;
}
