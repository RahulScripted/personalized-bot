import { useRef, useState } from "react";
import { getProfile, saveLearned } from "../shared/storage";
import type { AnswerResult, BgResponse } from "../shared/types";
import { extractJobText } from "./detect";
import { runAutofill, type Outcome } from "./engine";
import { fillField } from "./fill";

type Phase = "idle" | "filling" | "asking" | "review" | "done";
interface Draft { label: string; text: string; flagged: boolean; field: Outcome["questions"][number] }

const FINAL_NOTE = "Your application is ready for final review. All detected fields have been processed. Please review and submit manually.";

export function Widget() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [log, setLog] = useState<string[]>([]);
  const [out, setOut] = useState<Outcome | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [error, setError] = useState("");
  const stop = useRef(false);
  const add = (m: string) => setLog((l) => [...l.slice(-30), m]);

  async function start() {
    stop.current = false; setError(""); setLog([]); setDrafts([]); setPhase("filling");
    const profile = await getProfile();
    const outcome = await runAutofill(profile, add);
    setOut(outcome);
    if (outcome.questions.length && !stop.current) {
      if (profile.resumeText.length < 20) {
        setError("Add your resume text in the ApplyPilot popup to answer open questions.");
        setPhase("done"); return;
      }
      setPhase("asking"); add(`Generating ${outcome.questions.length} answer(s)...`);
      const res: BgResponse = await chrome.runtime.sendMessage({
        type: "ANSWERS", jd: extractJobText(), resume: profile.resumeText,
        questions: outcome.questions.map((q) => q.label),
      });
      if (stop.current) { setPhase("idle"); return; }
      if (!res.ok) { setError(res.error); setPhase("done"); return; }
      const results: AnswerResult[] = res.results ?? [];
      setDrafts(outcome.questions.map((field, i) => {
        const r = results[i];
        const flagged = !r || r.requiresReview;
        return { label: field.label, field, flagged, text: flagged ? "" : r.answer };
      }));
      setPhase("review"); return;
    }
    setPhase("done");
  }

  async function applyDrafts() {
    for (const d of drafts) {
      const text = d.text.trim();
      if (!text) continue;
      if (await fillField(d.field, text)) { await saveLearned(d.label, text); add(`Filled "${d.label}"`); }
      else add(`Site rejected the answer for "${d.label}"`);
    }
    setDrafts([]); setPhase("done");
  }

  if (!open) {
    return <button className="pill" onClick={() => setOpen(true)}><span className="dot" />ApplyPilot · Application detected</button>;
  }
  const busy = phase === "filling" || phase === "asking";
  return (
    <div className="panel">
      <div className="hd"><span>ApplyPilot AI</span><button className="x" onClick={() => setOpen(false)} aria-label="Minimise">–</button></div>
      <div className="bd">
        {phase === "idle" && <p className="muted">Fills your details and drafts answers for open questions. It never clicks Submit.</p>}
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn p" disabled={busy} onClick={start}>{phase === "idle" ? "Start Autofill" : "Run again"}</button>
          {busy && <button className="btn" onClick={() => { stop.current = true; setPhase("idle"); add("Stopped"); }}>Stop</button>}
        </div>
        {error && <div className="item warn">{error}</div>}
        {phase === "review" && (<>
          <div className="sec">Review answers before they are entered</div>
          {drafts.map((d, i) => (
            <div key={i}>
              <div className="muted">{d.label}{d.flagged && " · needs your input"}</div>
              <textarea value={d.text} placeholder={d.flagged ? "Not in your resume. Type your answer." : ""}
                onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
            </div>
          ))}
          <button className="btn p" onClick={applyDrafts}>Fill approved answers</button>
        </>)}
        {out && (phase === "done" || phase === "review") && (<>
          <div className="sec">Filled {out.filled} field(s)</div>
          {out.needsInput.length > 0 && <div className="sec">Needs your input</div>}
          {out.needsInput.map((n, i) => <div className="item warn" key={i}>{n.label}: {n.reason}</div>)}
          {out.manual.length > 0 && <div className="sec">Do these yourself</div>}
          {out.manual.map((n, i) => <div className="item" key={i}>{n.label}: {n.reason}</div>)}
          {phase === "done" && <div className="note">{FINAL_NOTE}</div>}
        </>)}
        {log.length > 0 && <div className="log">{log.map((l, i) => <div key={i}>{l}</div>)}</div>}
      </div>
    </div>
  );
}
