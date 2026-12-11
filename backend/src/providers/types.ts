import type { Page } from "playwright";

export interface ProviderSpec {
  name: string;
  url: string;
  /** Visible input element (textarea or contenteditable) */
  input: string;
  /** Send button; if null, Enter is pressed */
  send: string | null;
  /** Locator matching every assistant message; the last one is the reply */
  reply: string;
  /** Present only while the model is still generating */
  busy: string;
  /** Present when the user is logged out */
  loggedOutHint?: string;
}

export type { Page };
