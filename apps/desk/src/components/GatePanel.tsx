import { useEffect, useId, useRef, useState } from "react";
import type {
  BlockStatus,
  ClientBrief,
  GateAnswer,
  GateAnswerKind,
} from "@loop-desk/shared";
import { gateKindLabel } from "../labels";
import type { TimelineRunStatus } from "../timeline";

type Props = {
  history: GateAnswer[];
  brief: ClientBrief;
  currentBlock: BlockStatus | null;
  cycle: number;
  timelineStatus: TimelineRunStatus;
  onSubmit: (answer: GateAnswer) => void;
};

const kinds: GateAnswerKind[] = ["ok", "ok_but", "no"];

const kindHints: Record<GateAnswerKind, string> = {
  ok: "Looks good — continue",
  ok_but: "OK, but change this…",
  no: "Stop — explain why",
};

function decidePrompt(status: TimelineRunStatus, cycle: number): string {
  if (status === "running") {
    return "Agents are still working — you can wait, or send ok, but / no if you already see a problem.";
  }
  if (status === "blocked") {
    return "You stopped the last cycle. Adjust what should change, then send ok or ok, but to continue.";
  }
  if (status === "complete" || cycle > 0) {
    return "Review the agent console + SPEICHE preview on the right. Approve the slice, request a fix, or stop.";
  }
  return "You are approving the planned work steps for this job. Agents have not run a cycle yet — first ok / ok, but starts Plan → Build → Review.";
}

export function GatePanel({
  history,
  brief,
  currentBlock,
  cycle,
  timelineStatus,
  onSubmit,
}: Props) {
  const [kind, setKind] = useState<GateAnswerKind>("ok");
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const noteId = useId();
  const needsNote = kind === "ok_but" || kind === "no";
  const canSubmit = !needsNote || note.trim().length > 0;
  const acceptance = brief.acceptance.slice(0, 4);

  useEffect(() => {
    if (!needsNote) return;
    noteRef.current?.focus();
  }, [kind, needsNote]);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 2200);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) {
        return;
      }
      if (e.key === "1") setKind("ok");
      if (e.key === "2") setKind("ok_but");
      if (e.key === "3") setKind("no");
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        const form = document.getElementById("gate-panel")?.querySelector("form");
        form?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = note.trim();
    if (needsNote && !trimmed) return;
    onSubmit({
      kind,
      note: trimmed || undefined,
      at: new Date().toISOString(),
    });
    setFlash(`Recorded ${gateKindLabel[kind]}`);
    setNote("");
    setKind("ok");
  }

  return (
    <section
      id="gate-panel"
      className="panel panel--gate"
      aria-labelledby="gate-heading"
    >
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Step 3 · Your turn</span>
          <h2 id="gate-heading">Your decision</h2>
        </div>
        <p>{decidePrompt(timelineStatus, cycle)}</p>
      </header>

      <aside className="decide-context" aria-label="What you are deciding">
        <p className="decide-context__label">What you’re deciding</p>
        <p className="decide-context__job">
          <strong>{brief.title}</strong>
        </p>
        <p className="decide-context__summary">{brief.summary}</p>
        <dl className="decide-context__meta">
          <div>
            <dt>Now</dt>
            <dd>
              {currentBlock
                ? `${currentBlock.blockId}${currentBlock.goal ? ` — ${currentBlock.goal}` : ""}`
                : "No work step yet"}
            </dd>
          </div>
          <div>
            <dt>Look at</dt>
            <dd>
              {cycle > 0 || timelineStatus === "running"
                ? "Agent console + SPEICHE preview (right)"
                : "Work steps below · then send first gate"}
            </dd>
          </div>
        </dl>
        {acceptance.length > 0 ? (
          <div className="decide-context__accept">
            <p className="decide-context__accept-label">Accept when</p>
            <ul>
              {acceptance.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="decide-context__verbs muted">
          <strong>ok</strong> = ship next · <strong>ok, but</strong> = ship + teach a
          fix · <strong>no</strong> = stop
        </p>
      </aside>

      <form className="gate-form" onSubmit={submit}>
        <div className="gate-actions" role="group" aria-label="Gate answer">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              className={`gate-btn gate-btn--${k}${kind === k ? " is-selected" : ""}`}
              onClick={() => setKind(k)}
              aria-pressed={kind === k}
            >
              <span className="gate-btn__label">{gateKindLabel[k]}</span>
              <span className="gate-btn__hint">{kindHints[k]}</span>
            </button>
          ))}
        </div>

        <label className="field" htmlFor={noteId}>
          <span>Note {needsNote ? "(required)" : "(optional)"}</span>
          <textarea
            id={noteId}
            ref={noteRef}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder={
              kind === "ok"
                ? "Optional comment…"
                : kind === "ok_but"
                  ? "What still needs to change?"
                  : "Why decline?"
            }
            required={needsNote}
          />
        </label>

        <div className="gate-submit-row">
          <button type="submit" className="primary" disabled={!canSubmit}>
            Send decision
          </button>
          {flash ? (
            <p className="gate-flash" role="status">
              {flash}
            </p>
          ) : (
            <p className="muted">
              Keys 1 / 2 / 3 select · ⌘/Ctrl+Enter sends (when not typing a note)
            </p>
          )}
        </div>
      </form>

      <div className="history" aria-live="polite">
        <h3>Earlier decisions</h3>
        {history.length === 0 ? (
          <p className="muted">Nothing sent yet — choose ok / ok, but / no above.</p>
        ) : (
          <ul>
            {history.slice(0, 5).map((answer, i) => (
              <li key={`${answer.at ?? i}-${answer.kind}`}>
                <strong className={`history__kind history__kind--${answer.kind}`}>
                  {gateKindLabel[answer.kind]}
                </strong>
                {answer.note ? <span> — {answer.note}</span> : null}
                {answer.at ? (
                  <time className="muted" dateTime={answer.at}>
                    {" "}
                    ·{" "}
                    {new Intl.DateTimeFormat("en-GB", {
                      timeStyle: "medium",
                      timeZone: "Europe/Vienna",
                    }).format(new Date(answer.at))}
                  </time>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {history.length > 5 ? (
          <p className="muted">+{history.length - 5} earlier</p>
        ) : null}
      </div>
    </section>
  );
}
