import { useEffect, useState } from "react";
import { Plug, ShieldCheck, User } from "lucide-react";
import { getProfile, getSettings, setProfile, setSettings } from "../src/shared/storage";
import { PROFILE_FIELDS, defaultSettings, emptyProfile, type BgResponse } from "../src/shared/types";

const input = "w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-sm outline-none focus:border-neutral-900";

export function App() {
  const [tab, setTab] = useState<"profile" | "settings">("profile");
  const [profile, setP] = useState(emptyProfile());
  const [settings, setS] = useState(defaultSettings);
  const [status, setStatus] = useState<"unknown" | "ok" | "down">("unknown");
  const [saved, setSaved] = useState(false);

  useEffect(() => { getProfile().then(setP); getSettings().then(setS); }, []);
  useEffect(() => {
    if (!settings.token) return setStatus("down");
    chrome.runtime.sendMessage({ type: "HEALTH" }).then((r: BgResponse) => setStatus(r.ok ? "ok" : "down"));
  }, [settings.token, settings.backendUrl]);

  async function save() {
    await setProfile(profile); await setSettings(settings);
    setSaved(true); setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="p-4 text-neutral-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold"><ShieldCheck size={18} /> ApplyPilot AI</div>
        <span className={`flex items-center gap-1.5 text-xs ${status === "ok" ? "text-green-600" : "text-neutral-500"}`}>
          <Plug size={12} />{status === "ok" ? "Backend connected" : "Backend offline"}
        </span>
      </div>
      <div className="mb-3 flex gap-1 rounded-lg bg-neutral-100 p-1 text-sm">
        {(["profile", "settings"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 rounded-md py-1 capitalize ${tab === t ? "bg-white shadow-sm" : "text-neutral-500"}`}>{t}</button>
        ))}
      </div>

      {tab === "profile" ? (
        <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
          <p className="flex items-center gap-1.5 text-xs text-neutral-500"><User size={12} /> Only what you enter here is ever used. Empty fields are never guessed.</p>
          {PROFILE_FIELDS.map(([k, label]) => (
            <label key={k} className="block text-xs text-neutral-600">{label}
              <input className={input} value={profile[k]} onChange={(e) => setP({ ...profile, [k]: e.target.value })} />
            </label>
          ))}
          <label className="block text-xs text-neutral-600">Resume text (used for AI answers)
            <textarea className={`${input} h-32`} value={profile.resumeText} onChange={(e) => setP({ ...profile, resumeText: e.target.value })} />
          </label>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="flex items-center justify-between text-sm">Auto-show on application pages
            <input type="checkbox" checked={settings.enabled} onChange={(e) => setS({ ...settings, enabled: e.target.checked })} />
          </label>
          <label className="block text-xs text-neutral-600">Backend URL
            <input className={input} value={settings.backendUrl} onChange={(e) => setS({ ...settings, backendUrl: e.target.value })} />
          </label>
          <label className="block text-xs text-neutral-600">Backend token (LOCAL_API_TOKEN)
            <input className={input} type="password" value={settings.token} onChange={(e) => setS({ ...settings, token: e.target.value })} />
          </label>
        </div>
      )}
      <button onClick={save} className="mt-3 w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white">{saved ? "Saved" : "Save"}</button>
    </div>
  );
}
