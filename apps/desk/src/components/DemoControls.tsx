type Props = {
  onReset: () => void;
  onLoadExample: () => void;
};

export function DemoControls({ onReset, onLoadExample }: Props) {
  return (
    <div className="demo-controls" role="region" aria-label="Demo helpers">
      <p className="demo-controls__label">Jury quick start</p>
      <div className="demo-controls__row">
        <button type="button" className="btn btn--primary" onClick={onLoadExample}>
          Load example brief
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            if (
              typeof window !== "undefined" &&
              window.confirm("Clear saved brief, gates, and RSI memory in this browser?")
            ) {
              onReset();
            }
          }}
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
