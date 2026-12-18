import { useEffect, useId, useRef, useState } from "react";
import type { GateAnswer, GateAnswerKind } from "@loop-desk/shared";
import { DECISIONS, type DecisionFocus } from "../decisions";
import { gateKindLabel } from "../labels";
import type { LoopPhase, TimelineRunStatus } from "../timeline";

type Props = {
  focus: DecisionFocus;
  questionNo: number;
  status: TimelineRunStatus;
  cycle: number;
  phases: LoopPhase[];
  history: GateAnswer[];
  onSubmit: (answer: GateAnswer) => void;
};

const OPTIONS: { kind: GateAnswerKind; key: string; title: string; hint: string }[] = [
  { kind: "ok", key: "1", title: "Yes, ship it", hint: "Agents build the next slice" },
  { kind: "ok_but", key: "2", title: "Yes, but change…", hint: "Ship with your note — Memory learns it" },
  { kind: "no", key: "3", title: "No, stop", hint: "Pause and say why" },
];

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeStyle: "short",
  timeZone: "Europe/Vienna",
});

export function DecisionCard({
  focus,
  questionNo,
  status,
  cycle,
  phases,
  history,
  onSubmit,
}: Props) {
  const [kind, setKind] = useState<GateAnswerKind | null>(null);
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const noteId = useId();
  const running = status === "running";
  const needsNote = kind === "ok_but" || kind === "no";
  const canSubmit = kind !== null && (!needsNote || note.trim().length > 0);
  const lastNote =
    cycle > 0 && history[0]?.kind === "ok_but" ? history[0].note : undefined;

  useEffect(() => {
    setChecked([]);
  }, [focus.id]);

  useEffect(() => {
    if (needsNote) noteRef.current?.focus();
  }, [kind, needsNote]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing =
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLInputElement &&
          !["checkbox", "radio", "button"].includes(target.type)) ||
        target?.isContentEditable;
      if (typing) return;
      const opt = OPTIONS.find((o) => o.key === e.key);
      if (opt) {
        e.preventDefault();
        setKind(opt.kind);
      }
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        document.getElementById("gate-panel")?.querySelector("form")?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleCheck(item: string) {
    setChecked((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !kind || running) return;
    onSubmit({ kind, note: note.trim() || undefined, at: new Date().toISOString() });
    setNote("");
    setKind(null);
  }

  if (running) {
    const active = phases.find((p) => p.state === "active");
    return (
      <section id="gate-panel" className="ask ask--waiting" aria-live="polite">
        <p className="ask__eyebrow">Agents working · nothing needs you</p>
        <h2 className="ask__question">Building: {focus.subject}</h2>
        <p className="ask__lede">
          {focus.role.area} · reviewer {focus.role.reviewer} · <code>{focus.role.branch}</code>
        </p>
        <p className="ask__lede">
          {active ? `${active.label}: ${focus.build[active.id]}.` : "Starting…"} Watch the
          teal pulse in the preview. You get one question when Review finishes.
        </p>
        <ol className="ask__progress" aria-label="Progress">
          {phases.map((p) => (
            <li key={p.id} className={`ask__progress-step is-${p.state}`}>
              {p.label}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section
      id="gate-panel"
      className={`ask${status === "blocked" ? " ask--blocked" : ""}`}
      aria-labelledby="ask-question"
    >
      <div className="ask__top">
        <p className="ask__eyebrow">
          {status === "blocked" ? "Stopped · answer again" : "Needs your decision"}
        </p>
        <p className="ask__count" aria-label={`Question ${questionNo} of ${DECISIONS.length}`}>
          {DECISIONS.map((d, i) => (
            <span
              key={d.id}
              className={`ask__count-dot${i + 1 === questionNo ? " is-current" : ""}${i + 1 < questionNo ? " is-done" : ""}`}
            />
          ))}
          <span>
            {questionNo} / {DECISIONS.length}
          </span>
        </p>
      </div>

      <h2 id="ask-question" className="ask__question">
        {focus.question}
      </h2>

      <div className="ask__about">
        <span className="ask__about-label">About</span>
        <strong>{focus.subject}</strong>
        <span className="ask__about-hint">
          marked {status === "blocked" ? "red" : "amber"} in the preview
        </span>
      </div>

      <dl className="ask__role" aria-label="Who owns this part">
        <div>
          <dt>Role</dt>
          <dd>{focus.role.area}</dd>
        </div>
        <div>
          <dt>Reviewer</dt>
          <dd>{focus.role.reviewer}</dd>
        </div>
        <div>
          <dt>Branch</dt>
          <dd>
            <code>{focus.role.branch}</code>
          </dd>
        </div>
      </dl>

      <div className="ask__context">
        <div>
          <h3>{cycle > 0 ? "What agents changed" : "What’s on screen"}</h3>
          <ul className="ask__changed">
            {lastNote ? (
              <li className="ask__changed-note">
                Your note applied: “{lastNote}”
              </li>
            ) : null}
            {focus.changed.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Check before you answer</h3>
          <ul className="ask__checks">
            {focus.checkBeforeAnswer.map((item) => (
              <li key={item}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked.includes(item)}
                    onChange={() => toggleCheck(item)}
                  />
                  <span>{item}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <form className="ask__form" onSubmit={submit}>
        <div className="ask__options" role="radiogroup" aria-label="Your answer">
          {OPTIONS.map((o) => (
            <button
              key={o.kind}
              type="button"
              role="radio"
              aria-checked={kind === o.kind}
              className={`ask__option ask__option--${o.kind}${kind === o.kind ? " is-selected" : ""}`}
              onClick={() => setKind(o.kind)}
            >
              <kbd>{o.key}</kbd>
              <span className="ask__option-text">
                <span className="ask__option-title">{o.title}</span>
                <span className="ask__option-hint">{o.hint}</span>
              </span>
            </button>
          ))}
        </div>

        {needsNote ? (
          <label className="ask__note" htmlFor={noteId}>
            <span>{kind === "ok_but" ? "What should change?" : "Why stop?"}</span>
            <textarea
              id={noteId}
              ref={noteRef}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder={
                kind === "ok_but"
                  ? "e.g. make the button text larger"
                  : "e.g. wrong tone for the brand"
              }
              required
            />
          </label>
        ) : null}

        <div className="ask__submit">
          <button type="submit" className="btn btn--primary ask__send" disabled={!canSubmit}>
            {kind ? `Send “${gateKindLabel[kind]}”` : "Pick an answer"}
          </button>
          <span className="ask__keys">Keys 1 · 2 · 3, then ⌘/Ctrl + Enter</span>
        </div>
      </form>

      {history.length > 0 ? (
        <details className="ask__history">
          <summary>Your earlier answers ({history.length})</summary>
          <ul>
            {history.slice(0, 6).map((a, i) => (
              <li key={`${a.at ?? i}-${a.kind}`}>
                <strong className={`history__kind history__kind--${a.kind}`}>
                  {gateKindLabel[a.kind]}
                </strong>
                {a.note ? <span> — {a.note}</span> : null}
                {a.at ? <time dateTime={a.at}> · {timeFmt.format(new Date(a.at))}</time> : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
