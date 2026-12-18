import type { ClientBrief } from "@loop-desk/shared";

type Props = {
  brief: ClientBrief;
  currentBlockId: string;
};

export function BriefBanner({ brief, currentBlockId }: Props) {
  return (
    <section className="brief" aria-labelledby="brief-heading">
      <p className="brand">Loop Desk</p>
      <h1 id="brief-heading">{brief.title}</h1>
      <p className="brief__summary">{brief.summary}</p>
      <dl className="brief__meta">
        <div>
          <dt>Aktueller Block</dt>
          <dd>{currentBlockId}</dd>
        </div>
        <div>
          <dt>Brief-ID</dt>
          <dd>{brief.id}</dd>
        </div>
        <div>
          <dt>Quelle</dt>
          <dd>{brief.source ?? "manual"}</dd>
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
