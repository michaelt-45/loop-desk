import { useState } from "react";
import type { GateAnswer, GateAnswerKind } from "@loop-desk/shared";
import { gateKindLabel } from "../labels";

type Props = {
  history: GateAnswer[];
  onSubmit: (answer: GateAnswer) => void;
};

const kinds: GateAnswerKind[] = ["ok", "ok_but", "no"];

export function GatePanel({ history, onSubmit }: Props) {
  const [kind, setKind] = useState<GateAnswerKind>("ok");
  const [note, setNote] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = note.trim();
    if ((kind === "ok_but" || kind === "no") && !trimmed) return;
    onSubmit({
      kind,
      note: trimmed || undefined,
      at: new Date().toISOString(),
    });
    setNote("");
    setKind("ok");
  }

  return (
    <section className="panel panel--gate" aria-labelledby="gate-heading">
      <header className="panel__head">
        <h2 id="gate-heading">Gate</h2>
        <p>Write your answer — no terminal. Answers persist in this browser.</p>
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
              {gateKindLabel[k]}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Note {kind === "ok" ? "(optional)" : "(required)"}</span>
          <textarea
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
            required={kind === "ok_but" || kind === "no"}
          />
        </label>

        <button type="submit" className="primary">
          Send gate answer
        </button>
      </form>

      <div className="history" aria-live="polite">
        <h3>History</h3>
        {history.length === 0 ? (
          <p className="muted">No gate answers yet — send ok / ok, but / no above.</p>
        ) : (
          <ul>
            {history.map((answer, i) => (
              <li key={`${answer.at ?? i}-${answer.kind}`}>
                <strong>{gateKindLabel[answer.kind]}</strong>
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
      </div>
    </section>
  );
}
