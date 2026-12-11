import { createRoot, type Root } from "react-dom/client";
import { getSettings } from "../shared/storage";
import { css } from "./widget.css";
import { detectApplicationPage } from "./detect";
import { Widget } from "./Widget";

let host: HTMLElement | null = null;
let root: Root | null = null;

function mount() {
  if (host) return;
  host = document.createElement("div");
  host.id = "applypilot-root";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = css;
  const mountPoint = document.createElement("div");
  shadow.append(style, mountPoint);
  document.documentElement.append(host);
  root = createRoot(mountPoint);
  root.render(<Widget />);
}
function unmount() {
  root?.unmount(); host?.remove(); root = null; host = null;
}

async function check() {
  const { enabled } = await getSettings();
  if (enabled && detectApplicationPage().detected) mount();
  else unmount();
}

// Re-check on DOM changes and SPA navigation, debounced.
let timer: number | undefined;
const schedule = () => { clearTimeout(timer); timer = window.setTimeout(check, 800); };
new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener("popstate", schedule);
chrome.storage.onChanged.addListener(schedule);
check();
