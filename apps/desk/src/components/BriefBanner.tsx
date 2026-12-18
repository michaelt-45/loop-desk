import type { ClientBrief } from "@loop-desk/shared";

type Props = {
  brief: ClientBrief;
  currentBlockId: string;
  planned?: boolean;
};

export function BriefBanner({ brief, currentBlockId, planned = false }: Props) {
  return (
    <section className="brief brief--compact" aria-labelledby="brief-heading">
      <div className="brief__top">
        <div className="brand-mark">
          <p className="brand">Loop Desk</p>
          <span className="brand-mark__tag">Review desk</span>
        </div>
        <p className="brief__tagline">
          You decide · agents build · memory improves the next cycle
        </p>
      </div>
      <h1 id="brief-heading">{brief.title}</h1>
      <p className="brief__summary">{brief.summary}</p>
      <dl className="brief__meta brief__meta--compact">
        <div>
          <dt>Now</dt>
          <dd>{currentBlockId}</dd>
        </div>
        <div>
          <dt>Plan</dt>
          <dd>{planned ? "Ready" : "Set up"}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{brief.source ?? "manual"}</dd>
        </div>
      </dl>
    </section>
  );
}
