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
        <span className="brand-mark__tag">Gate Workspace</span>
      </div>
      <h1 id="brief-heading">{brief.title}</h1>
      <p className="brief__summary">{brief.summary}</p>
      <dl className="brief__meta">
        <div>
          <dt>Current block</dt>
          <dd>{currentBlockId}</dd>
        </div>
        <div>
          <dt>Brief ID</dt>
          <dd>{brief.id}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{brief.source ?? "manual"}</dd>
        </div>
        <div>
          <dt>Plan</dt>
          <dd>{planned ? "Agents planned" : "Stub feed"}</dd>
        </div>
      </dl>
      {brief.acceptance.length > 0 ? (
        <ul className="brief__accept">
          {brief.acceptance.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
