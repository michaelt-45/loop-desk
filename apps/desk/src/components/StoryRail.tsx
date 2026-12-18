export type StoryStepId = "brief" | "blocks" | "gate" | "artefact";

type Step = {
  id: StoryStepId;
  label: string;
  hint: string;
  done: boolean;
  current: boolean;
};

type Props = {
  steps: Step[];
};

export function StoryRail({ steps }: Props) {
  return (
    <nav className="story" aria-label="How Loop Desk works, step by step">
      <p className="story__eyebrow">How it works</p>
      <p className="story__lede">
        Four simple steps — follow them top to bottom. Highlighted = where you are now.
      </p>
      <ol className="story__steps">
        {steps.map((step, i) => (
          <li
            key={step.id}
            className={`story__step${step.done ? " is-done" : ""}${step.current ? " is-current" : ""}`}
          >
            {i > 0 ? <span className="story__connector" aria-hidden="true" /> : null}
            <div className="story__card">
              <span className="story__index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>{step.label}</strong>
                <p>{step.hint}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}
