import { describe, expect, it, vi } from "vitest";
import { isSubmitLike, safeClick } from "./guard";
import { mapField, pickOption, isOpenQuestion } from "./resolve";
import { detectApplicationPage } from "./detect";
import { setNativeValue } from "./fill";

const btn = (html: string) => { document.body.innerHTML = html; return document.querySelector("button, input") as HTMLElement; };

describe("submit guard", () => {
  it.each(["Submit Application", "Send application", "Apply now", "I agree and submit", "Confirm", "Finish & certify"])("blocks %s", (t) => {
    expect(isSubmitLike(btn(`<button>${t}</button>`))).toBe(true);
  });
  it("blocks unlabeled submit-type buttons", () => expect(isSubmitLike(btn('<button type="submit">Go</button>'))).toBe(true));
  it("allows Next and Continue", () => {
    expect(isSubmitLike(btn("<button type='button'>Next</button>"))).toBe(false);
    expect(isSubmitLike(btn("<button type='submit'>Continue</button>"))).toBe(false);
  });
  it("safeClick throws and never clicks a final button", () => {
    const b = btn("<button>Submit Application</button>"); const spy = vi.fn(); b.addEventListener("click", spy);
    expect(() => safeClick(b)).toThrow(); expect(spy).not.toHaveBeenCalled();
  });
});

describe("field mapping", () => {
  const f = (label: string, extra = {}) => ({ label, name: "", placeholder: "", autocomplete: "", ...extra });
  it("maps common labels", () => {
    expect(mapField(f("First Name"))?.key).toBe("firstName");
    expect(mapField(f("Expected CTC (LPA)"))?.key).toBe("expectedSalary");
    expect(mapField(f("Current CTC"))?.key).toBe("currentSalary");
    expect(mapField(f("Notice period"))?.key).toBe("noticePeriod");
  });
  it("uses autocomplete with high confidence", () => expect(mapField(f("x", { autocomplete: "email" }))?.confidence).toBeGreaterThan(0.9));
  it("returns null for unknown labels", () => expect(mapField(f("Favourite colour"))).toBeNull());
  it("does not guess dropdown options", () => {
    expect(pickOption(["Select", "30 days", "60 days"], "30 days")).toBe("30 days");
    expect(pickOption(["Select", "Yes", "No"], "maybe")).toBeNull();
  });
  it("flags open questions", () => {
    document.body.innerHTML = "<textarea></textarea>";
    const el = document.querySelector("textarea")!;
    expect(isOpenQuestion({ kind: "textarea", el, label: "Why us?", name: "", placeholder: "", autocomplete: "", required: false, maxLength: 0, options: [] })).toBe(true);
  });
});

describe("detection and fill", () => {
  it("detects a job application form", () => {
    document.title = "Apply - Frontend Engineer";
    document.body.innerHTML = "<form><input type=text><input type=email><input type=tel><input type=file></form>";
    expect(detectApplicationPage(document, { hostname: "example.com", href: "https://example.com/careers/1" } as Location).detected).toBe(true);
  });
  it("ignores a plain login-like page", () => {
    document.title = "Home"; document.body.innerHTML = "<input type=text>";
    expect(detectApplicationPage(document, { hostname: "example.com", href: "https://example.com/" } as Location).detected).toBe(false);
  });
  it("fires events so controlled inputs update", () => {
    document.body.innerHTML = "<input id=a>"; const el = document.getElementById("a") as HTMLInputElement;
    const seen: string[] = []; ["input", "change", "blur"].forEach((e) => el.addEventListener(e, () => seen.push(e)));
    setNativeValue(el, "hi"); expect(el.value).toBe("hi"); expect(seen).toEqual(["input", "change", "blur"]);
  });
});
