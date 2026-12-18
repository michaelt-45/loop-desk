import { useEffect, useId, useRef, useState } from "react";
import type { GateAnswer, GateAnswerKind } from "@loop-desk/shared";
import { DECISIONS, type DecisionFocus } from "../decisions";
import { gateKindLabel } from "../labels";
import type { FixRound, GateOutcome } from "../reviewFlow";
import type { LoopPhase, TimelineRunStatus } from "../timeline";

type Props = {
  focus: DecisionFocus;
  questionNo: number;
  status: TimelineRunStatus;
  cycle: number;
  phases: LoopPhase[];
  history: GateAnswer[];
  /** Earlier "ok, but" rounds on this part, oldest first */
  rounds: FixRound[];
  flowMode: GateOutcome["mode"] | null;
  backgroundSubject?: string;
  allDone: boolean;
  onSubmit: (answer: GateAnswer) => void;
};

const OPTIONS: { kind: GateAnswerKind; key: string; title: string; hint: string }[] = [
  { kind: "ok", key: "1", title: "Approve this version", hint: "Tick every check first — nothing is published" },
  { kind: "ok_but", key: "2", title: "Request change", hint: "Not approved yet — fixed first, then shown again" },
  { kind: "no", key: "3", title: "Stop", hint: "Pause this part and say why" },
];

const SEND_LABEL: Record<GateAnswerKind, string> = {
  ok: "Approve this version",
  ok_but: "Send change request",
  no: "Stop this part",
};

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
  rounds,
  flowMode,
  backgroundSubject,
  allDone,
  onSubmit,
}: Props) {
  const [kind, setKind] = useState<GateAnswerKind | null>(null);
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const noteId = useId();
  const running = status === "running";
  const needsNote = kind === "ok_but" || kind === "no";
  const checksLeft = focus.checkBeforeAnswer.filter((c) => !checked.includes(c)).length;
  const canSubmit =
    kind !== null && (needsNote ? note.trim().length > 0 : checksLeft === 0);
  const lastRound = rounds[rounds.length - 1];

  useEffect(() => {
    setChecked([]);
    setNote("");
    setKind(null);
  }, [focus.id, rounds.length]);

  useEffect(() => {
    if (needsNote) noteRef.current?.focus();
  }, [kind, needsNote]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const panel = document.getElementById("gate-panel");
      const outsidePanel = Boolean(target && panel && !panel.contains(target) && target !== document.body);
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        if (outsidePanel) return;
        e.preventDefault();
        panel?.querySelector("form")?.requestSubmit();
        return;
      }
      if (outsidePanel && target?.closest("input, textarea, select, [contenteditable]")) return;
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
    onSubmit({ kind, note: needsNote ? note.trim() : undefined, at: new Date().toISOString() });
    setNote("");
    setKind(null);
  }

  if (allDone) {
    return (
      <section id="gate-panel" className="ask ask--done" aria-live="polite">
        <p className="ask__eyebrow">Nothing needs you</p>
        <h2 className="ask__question">All parts approved — ready to ship</h2>
        <p className="ask__lede">
          Every part of the SPEICHE example has your approval. This is a simulation: nothing was
          published. Open any step in the process map to reopen it.
        </p>
      </section>
    );
  }

  if (running) {
    const active = phases.find((p) => p.state === "active");
    const fixing = flowMode === "fix-now" && lastRound;
    return (
      <section id="gate-panel" className="ask ask--waiting" aria-live="polite">
        <p className="ask__eyebrow">
          {fixing ? "Fixing your feedback first · nothing needs you" : "Agents working · nothing needs you"}
        </p>
        <h2 className="ask__question">
          {fixing ? "Fixing" : "Building"}: {focus.subject}
        </h2>
        {fixing ? (
          <blockquote className="ask__quote">You said: “{lastRound.feedback}”</blockquote>
        ) : null}
        {backgroundSubject ? (
          <p className="ask__bg">
            Bigger change, so it runs in the background: <strong>{backgroundSubject}</strong>.
            It comes back to you as soon as it’s ready.
          </p>
        ) : null}
        <p className="ask__lede">
          {focus.role.area} · reviewer {focus.role.reviewer} · <code>{focus.role.branch}</code>
        </p>
        <p className="ask__lede">
          {active ? `${active.label}: ${fixing ? "applying your note" : focus.build[active.id]}.` : "Starting…"}{" "}
          Watch the teal pulse in the preview.{" "}
          {fixing
            ? "The same part comes back to you with what changed."
            : "You get one question when Review finishes."}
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
          {status === "blocked"
            ? "Stopped · answer again"
            : lastRound
              ? `Back for re-check · round ${rounds.length + 1}`
              : "Needs your decision"}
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

      {lastRound && status !== "blocked" ? (
        <div className="ask__rounds" aria-label="Your earlier feedback and what changed">
          <div>
            <h3>Your feedback before</h3>
            <blockquote className="ask__quote">“{lastRound.feedback}”</blockquote>
          </div>
          <div>
            <h3>What changed since</h3>
            <ul className="ask__changed">
              {lastRound.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          {rounds.length > 1 ? (
            <details className="ask__rounds-older">
              <summary>Earlier rounds ({rounds.length - 1})</summary>
              <ol>
                {rounds.slice(0, -1).map((r, i) => (
                  <li key={`${i}-${r.feedback}`}>“{r.feedback}”</li>
                ))}
              </ol>
            </details>
          ) : null}
        </div>
      ) : null}

      {backgroundSubject ? (
        <p className="ask__bg">
          In the background: fixing <strong>{backgroundSubject}</strong>. It comes back to you
          right after this question.
        </p>
      ) : null}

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
          <h3>
            {lastRound ? "Already in place" : cycle > 0 ? "What agents built" : "What’s on screen"}
          </h3>
          <ul className="ask__changed">
            {focus.changed.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Required before approving</h3>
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
            {kind ? SEND_LABEL[kind] : "Pick an answer"}
          </button>
          {kind === "ok" && checksLeft > 0 ? (
            <span className="ask__keys">Tick {checksLeft} more check{checksLeft === 1 ? "" : "s"} to approve</span>
          ) : null}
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
