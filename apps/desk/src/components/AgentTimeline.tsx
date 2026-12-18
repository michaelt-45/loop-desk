import { phaseStateLabel } from "../labels";
import { timelineStatusLabel, type LoopPhase, type TimelineRunStatus } from "../timeline";

type Props = {
  phases: LoopPhase[];
  status: TimelineRunStatus;
  cycle: number;
};

export function AgentTimeline({ phases, status, cycle }: Props) {
  return (
    <section
      className="panel panel--timeline"
      aria-labelledby="timeline-heading"
      aria-live="polite"
    >
      <header className="panel__head timeline__head">
        <div>
          <h2 id="timeline-heading">Agent loop</h2>
          <p>{timelineStatusLabel(status)}</p>
        </div>
        {cycle > 0 ? (
          <span className="pill timeline__cycle" title="Demo cycles started from gate answers">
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
    </section>
  );
}
