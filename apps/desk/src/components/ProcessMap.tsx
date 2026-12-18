import { useState } from "react";
import type { GateAnswer } from "@loop-desk/shared";
import type { DecisionFocus } from "../decisions";
import { gateKindLabel } from "../labels";

export type StepState =
  | "done"
  | "stuck"
  | "building"
  | "needs"
  | "queued"
  | "reverted"
  | "fixing"
  | "recheck";

export type MapStep = {
  focus: DecisionFocus;
  state: StepState;
  answer?: GateAnswer;
};

type Props = {
  steps: MapStep[];
  running: boolean;
  onReopen: (id: string) => void;
  onRevert: (id: string) => void;
};

const STATE_LABEL: Record<StepState, string> = {
  done: "Done",
  stuck: "Stuck",
  building: "Building",
  needs: "Needs you",
  queued: "Queued",
  reverted: "Approval withdrawn",
  fixing: "Fixing (background)",
  recheck: "Re-check pending",
};

export function ProcessMap({ steps, running, onReopen, onRevert }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = steps.find((s) => s.focus.id === openId) ?? null;
  const shipped = steps.every((s) => s.state === "done");

  return (
    <section className="pmap" aria-label="Process map">
      <header className="pmap__head">
        <p className="pmap__title">Process map</p>
        <p className="pmap__hint">Click a step to see who owns it, look at it again, or withdraw its approval.</p>
      </header>

      <ol className="pmap__track">
        <li className="pmap__node pmap__node--done pmap__node--edge">
          <span className="pmap__name">Brief</span>
          <span className="pmap__state">Done</span>
        </li>
        {steps.map((step) => (
          <li key={step.focus.id} className={`pmap__node pmap__node--${step.state}`}>
            <button
              type="button"
              className={`pmap__btn${openId === step.focus.id ? " is-open" : ""}`}
              aria-expanded={openId === step.focus.id}
              onClick={() => setOpenId(openId === step.focus.id ? null : step.focus.id)}
            >
              <span className="pmap__name">{step.focus.subject}</span>
              <span className="pmap__state">{STATE_LABEL[step.state]}</span>
              <span className="pmap__who">
                {step.focus.role.area.split(" · ")[0]} · {step.focus.role.reviewer}
              </span>
            </button>
          </li>
        ))}
        <li className={`pmap__node pmap__node--edge pmap__node--${shipped ? "done" : "queued"}`}>
          <span className="pmap__name">Ship</span>
          <span className="pmap__state">{shipped ? "Ready" : "Waiting"}</span>
        </li>
      </ol>

      {open ? (
        <div className="pmap__detail">
          <div className="pmap__detail-info">
            <p className="pmap__detail-title">
              {open.focus.subject} <span>· {STATE_LABEL[open.state]}</span>
            </p>
            <p className="pmap__detail-meta">
              {open.focus.role.area} · reviewer {open.focus.role.reviewer} ·{" "}
              <code>{open.focus.role.branch}</code>
            </p>
            <p className="pmap__detail-meta">
              {open.answer
                ? `Last answer: ${gateKindLabel[open.answer.kind]}${open.answer.note ? ` — “${open.answer.note}”` : ""}`
                : open.state === "reverted"
                  ? "Approval withdrawn — answer it again. Your earlier answer stays in the history."
                  : "No answer yet."}
            </p>
          </div>
          <div className="pmap__detail-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={running || open.state === "needs"}
              onClick={() => {
                onReopen(open.focus.id);
                setOpenId(null);
              }}
            >
              Go to this step
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm pmap__revert"
              disabled={running || !open.answer}
              onClick={() => {
                onRevert(open.focus.id);
                setOpenId(null);
              }}
            >
              Withdraw approval
            </button>
          </div>
          {running ? <p className="pmap__detail-note">Agents are building — wait until Review finishes.</p> : null}
        </div>
      ) : null}
    </section>
  );
}
