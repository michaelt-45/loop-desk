import type { DecisionFocus } from "../decisions";
import type { LoopLogLine } from "../loopLogs";
import type { LoopPhase, TimelineRunStatus } from "../timeline";

type Props = {
  phases: LoopPhase[];
  status: TimelineRunStatus;
  cycle: number;
  focus: DecisionFocus;
  logs: LoopLogLine[];
  /** Phase lines for this run when they differ from the step's default build (fix rounds) */
  runLines?: { plan: string; build: string; review: string } | null;
  onOpenLog: () => void;
};

const STATE_WORD: Record<LoopPhase["state"], string> = {
  pending: "waiting",
  active: "working",
  done: "done",
  blocked: "stopped",
};

export function LiveBuildVisual({
  phases,
  status,
  cycle,
  focus,
  logs,
  runLines,
  onOpenLog,
}: Props) {
  const lines = runLines ?? focus.build;
  const active = phases.find((p) => p.state === "active");
  const headline =
    status === "running"
      ? active
        ? lines[active.id]
        : `Starting on: ${focus.subject}`
      : status === "complete"
        ? `Built: ${focus.subject} — ready for you`
        : status === "blocked"
          ? "Paused — waiting for your next answer"
          : "Agents start after your first answer";

  const ticker = logs
    .filter((l) => l.level !== "stage")
    .slice(-3);

  return (
    <section
      className={`live-build live-build--${status}`}
      aria-label="Live build"
      aria-live="polite"
    >
      <header className="live-build__head">
        <p className="live-build__eyebrow">
          <span className="live-build__dot" aria-hidden="true" />
          Live build{cycle > 0 ? ` · cycle ${cycle}` : ""}
        </p>
        <p className="live-build__title">{headline}</p>
      </header>

      <ol className="live-build__stages">
        {phases.map((phase) => (
          <li
            key={phase.id}
            className={`live-build__stage live-build__stage--${phase.state}`}
          >
            <span className="live-build__stage-name">{phase.label}</span>
            <span className="live-build__stage-state">
              {phase.agent} · {STATE_WORD[phase.state]}
            </span>
          </li>
        ))}
      </ol>

      {ticker.length > 0 ? (
        <div className="live-build__ticker">
          <ul>
            {ticker.map((l) => (
              <li key={l.id} className={`live-build__line live-build__line--${l.level}`}>
                {l.text}
              </li>
            ))}
          </ul>
          <button type="button" className="live-build__more" onClick={onOpenLog}>
            Full agent log
          </button>
        </div>
      ) : null}
    </section>
  );
}
