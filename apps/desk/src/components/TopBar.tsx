import type { Attention } from "../attention";

type Props = {
  jobTitle: string;
  planned: boolean;
  attention: Attention;
  onLoadExample: () => void;
  onReset: () => void;
};

export function TopBar({ jobTitle, planned, attention, onLoadExample, onReset }: Props) {
  return (
    <header className="topbar">
      <div className="topbar__row">
        <div className="topbar__brand">
          <span className="topbar__logo" aria-hidden="true">
            LD
          </span>
          <div>
            <p className="topbar__name">Loop Desk</p>
            <p className="topbar__job" title={jobTitle}>
              {planned ? jobTitle : "No job yet"}
            </p>
          </div>
        </div>
        <div className="topbar__demo" role="group" aria-label="Demo controls">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={onLoadExample}
            title="Loads the SPEICHE example job and asks the first question"
          >
            Load example
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>
      <p
        className={`topbar__attention topbar__attention--${attention.mode}`}
        role="status"
        aria-live="polite"
      >
        <span className="topbar__chip">{attention.chip}</span>
        <span className="topbar__title">{attention.title}</span>
      </p>
    </header>
  );
}
