import type { RsiState } from "../rsi";

type Props = {
  rsi: RsiState;
};

export function RsiPanel({ rsi }: Props) {
  const prefs = rsi.longTerm.preferences.slice(0, 3);
  const problems = rsi.longTerm.problems.slice(0, 3);
  const stm = rsi.shortTerm.slice(0, 3);

  return (
    <section className="panel panel--rsi" aria-labelledby="rsi-heading">
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Recursive self-improvement</span>
          <h2 id="rsi-heading">Memory · RSI</h2>
        </div>
        <p>
          Learns from your preferences and past problems. Short-term = recent
          gates; long-term = stable taste + failures (LSTM-style). Generation{" "}
          <strong>{rsi.generation}</strong>.
        </p>
      </header>

      {rsi.generation === 0 ? (
        <p className="muted rsi__empty">
          Send <strong>ok</strong> to reinforce a preference,{" "}
          <strong>ok, but</strong> / <strong>no</strong> with a note to store a
          problem. The next agent cycle recalls both.
        </p>
      ) : (
        <div className="rsi__columns">
          <div>
            <h3 className="rsi__col-title">Short-term</h3>
            {stm.length === 0 ? (
              <p className="muted">Empty</p>
            ) : (
              <ul className="rsi__list">
                {stm.map((t) => (
                  <li key={t.id}>
                    <span className="rsi__gen">{t.kind}</span>
                    <span>{t.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="rsi__col-title">Long-term preferences</h3>
            {prefs.length === 0 ? (
              <p className="muted">None yet</p>
            ) : (
              <ul className="rsi__list">
                {prefs.map((p) => (
                  <li key={p.id}>
                    <span className="rsi__gen">×{p.strength}</span>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="rsi__col-title">Long-term problems</h3>
            {problems.length === 0 ? (
              <p className="muted">None yet</p>
            ) : (
              <ul className="rsi__list">
                {problems.map((p) => (
                  <li key={p.id}>
                    <span className="rsi__gen">{p.fromGate}</span>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
