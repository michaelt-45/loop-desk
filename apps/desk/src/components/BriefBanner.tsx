import type { ClientBrief } from "@loop-desk/shared";

type Props = {
  brief: ClientBrief;
  currentBlockId: string;
  planned?: boolean;
};

export function BriefBanner({ brief, currentBlockId, planned = false }: Props) {
  return (
    <section className="brief" aria-labelledby="brief-heading">
      <div className="brand-mark">
        <p className="brand">Loop Desk</p>
        <span className="brand-mark__tag">Review desk</span>
      </div>
      <p className="brief__howto">
        One desk for any job — websites, product changes, or internal processes.
        You write the brief; agents build; you only answer{" "}
        <strong>ok</strong> / <strong>ok, but</strong> / <strong>no</strong>. The
        loop remembers your preferences and past problems (RSI) so the next cycle
        gets smarter.
      </p>
      <h1 id="brief-heading">{brief.title}</h1>
      <p className="brief__summary">{brief.summary}</p>
      <dl className="brief__meta">
        <div>
          <dt>Current step</dt>
          <dd>{currentBlockId}</dd>
        </div>
        <div>
          <dt>Job ID</dt>
          <dd>{brief.id}</dd>
        </div>
        <div>
          <dt>Where it came from</dt>
          <dd>{brief.source ?? "typed here"}</dd>
        </div>
        <div>
          <dt>Plan status</dt>
          <dd>{planned ? "Agents planned steps" : "Demo starter plan"}</dd>
        </div>
      </dl>
      {brief.acceptance.length > 0 ? (
        <>
          <p className="brief__accept-label">Done when</p>
          <ul className="brief__accept">
            {brief.acceptance.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
