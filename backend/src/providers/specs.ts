import { config } from "../config.js";
import type { ProviderSpec } from "./types.js";

// Selectors depend on each site's current markup and will need occasional updates.
export const specs: Record<string, ProviderSpec> = {
  chatgpt: {
    name: "chatgpt",
    url: config.urls.chatgpt,
    input: "#prompt-textarea",
    send: '[data-testid="send-button"]',
    reply: '[data-message-author-role="assistant"]',
    busy: '[data-testid="stop-button"]',
    loggedOutHint: '[data-testid="login-button"]',
  },
  gemini: {
    name: "gemini",
    url: config.urls.gemini,
    input: 'rich-textarea .ql-editor, div[contenteditable="true"]',
    send: 'button[aria-label*="Send"]',
    reply: "message-content",
    busy: 'button[aria-label*="Stop"]',
    loggedOutHint: 'a[href*="accounts.google.com/ServiceLogin"]',
  },
  claude: {
    name: "claude",
    url: config.urls.claude,
    input: 'div[contenteditable="true"]',
    send: 'button[aria-label*="Send"]',
    reply: ".font-claude-response, [data-is-streaming]",
    busy: '[data-is-streaming="true"], button[aria-label*="Stop"]',
  },
};
