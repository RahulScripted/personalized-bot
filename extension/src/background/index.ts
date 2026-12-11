import { getSettings } from "../shared/storage";
import type { BgRequest, BgResponse } from "../shared/types";

async function handle(req: BgRequest): Promise<BgResponse> {
  const s = await getSettings();
  if (!s.token) return { ok: false, error: "Add the backend token in ApplyPilot settings." };
  const headers = { "content-type": "application/json", "x-applypilot-token": s.token };
  try {
    if (req.type === "HEALTH") {
      const r = await fetch(`${s.backendUrl}/health`, { headers });
      return r.ok ? { ok: true } : { ok: false, error: `Backend returned ${r.status}` };
    }
    const r = await fetch(`${s.backendUrl}/answers`, {
      method: "POST", headers,
      body: JSON.stringify({ jd: req.jd, resume: req.resume, questions: req.questions }),
    });
    const data = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, results: data.results } : { ok: false, error: data.error ?? `Backend returned ${r.status}` };
  } catch {
    return { ok: false, error: "Cannot reach the backend. Run `npm run dev` in backend/." };
  }
}

chrome.runtime.onMessage.addListener((req: BgRequest, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id) return false;
  handle(req).then(sendResponse);
  return true;
});
