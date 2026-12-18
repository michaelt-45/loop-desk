import { useEffect, useId, useRef, useState } from "react";
import type { GateAnswer, GateAnswerKind } from "@loop-desk/shared";
import { gateKindLabel } from "../labels";

type Props = {
  history: GateAnswer[];
  onSubmit: (answer: GateAnswer) => void;
};

const kinds: GateAnswerKind[] = ["ok", "ok_but", "no"];

const kindHints: Record<GateAnswerKind, string> = {
  ok: "Looks good — continue",
  ok_but: "OK, but change this…",
  no: "Stop — explain why",
};

export function GatePanel({ history, onSubmit }: Props) {
  const [kind, setKind] = useState<GateAnswerKind>("ok");
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const noteId = useId();
  const needsNote = kind === "ok_but" || kind === "no";
  const canSubmit = !needsNote || note.trim().length > 0;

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
        <p>
          This is the only place you need to act. Your answer teaches the RSI
          memory (preferences + past problems) for the next cycle.
        </p>
      </header>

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
