import { useEffect, useRef } from "react";
import { phaseStateLabel } from "../labels";
import type { LoopLogLine } from "../loopLogs";
import {
  timelineStatusLabel,
  type LoopPhase,
  type TimelineRunStatus,
} from "../timeline";

type Props = {
  phases: LoopPhase[];
  status: TimelineRunStatus;
  cycle: number;
  logs: LoopLogLine[];
};

function levelPrefix(level: LoopLogLine["level"]): string {
  switch (level) {
    case "cmd":
      return "";
    case "ok":
      return "";
    case "warn":
      return "! ";
    case "stage":
      return "";
    case "sys":
      return "· ";
    default:
      return "  ";
  }
}

export function AgentTimeline({ phases, status, cycle, logs }: Props) {
  const consoleRef = useRef<HTMLPreElement>(null);
  const showConsole = status !== "idle" || logs.length > 0;

  useEffect(() => {
    const el = consoleRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [logs]);

  return (
    <section
      className="panel panel--timeline"
      aria-labelledby="timeline-heading"
      aria-live="polite"
    >
      <header className="panel__head timeline__head">
        <div>
          <h2 id="timeline-heading">What agents are doing</h2>
          <p>{timelineStatusLabel(status)}</p>
        </div>
        {cycle > 0 ? (
          <span
            className="pill timeline__cycle"
            title="Demo cycles started from gate answers"
          >
            Cycle {cycle}
          </span>
        ) : null}
      </header>

      <ol className={`timeline timeline--${status}`} role="list">
        {phases.map((phase, index) => (
          <li
            key={`${phase.id}-${cycle}`}
            className={`timeline__step state-phase-${phase.state}`}
            data-phase={phase.id}
          >
            {index > 0 ? (
              <span
                className={`timeline__connector${
                  phases[index - 1].state === "done" ? " is-lit" : ""
                }`}
                aria-hidden="true"
              />
            ) : null}
            <div className="timeline__node" aria-hidden="true">
              <span className="timeline__dot" />
            </div>
            <div className="timeline__body">
              <div className="timeline__title-row">
                <strong className="timeline__label">{phase.label}</strong>
                <span className={`pill state-phase-${phase.state}`}>
                  {phaseStateLabel[phase.state]}
                </span>
              </div>
              <p className="timeline__agent">{phase.agent}</p>
              <p className="muted timeline__detail">{phase.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      {showConsole ? (
        <div className="loop-console" aria-labelledby="loop-console-heading">
          <div className="loop-console__bar">
            <h3 id="loop-console-heading">Live activity</h3>
            <span className="loop-console__hint" aria-hidden="true">
              Plan · Build · Review
            </span>
          </div>
          <pre
            ref={consoleRef}
            className="loop-console__stream"
            tabIndex={0}
            role="log"
            aria-relevant="additions"
          >
            {logs.length === 0 ? (
              <span className="loop-console__empty">Starting agents…</span>
            ) : (
              logs.map((entry) => (
                <span
                  key={entry.id}
                  className={`loop-console__line loop-console__line--${entry.level} loop-console__line--${entry.phase}`}
                >
                  {levelPrefix(entry.level)}
                  {entry.text}
                  {"\n"}
                </span>
              ))
            )}
          </pre>
        </div>
      ) : (
        <p className="muted timeline__idle-hint">
          Nothing streaming yet. Send <strong>ok</strong> or{" "}
          <strong>ok, but</strong> under Your decision — then Plan → Build →
          Review appears here (and RSI memory is applied).
        </p>
      )}
    </section>
  );
}
