import type { BlockStatus } from "@loop-desk/shared";
import { blockStateLabel } from "../labels";

type Props = {
  blocks: BlockStatus[];
  currentBlockId?: string;
};

function formatUpdated(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Vienna",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function RoadmapList({ blocks, currentBlockId }: Props) {
  return (
    <section className="panel" aria-labelledby="roadmap-heading">
      <header className="panel__head">
        <h2 id="roadmap-heading">Roadmap</h2>
        <p>Blocks and status from the shared contract.</p>
      </header>
      {blocks.length === 0 ? (
        <div className="empty" role="status">
          <p>No blocks in the feed yet. Roadmap updates when the stub feed or live loop provides BlockStatus.</p>
        </div>
      ) : (
        <ol className="roadmap">
          {blocks.map((block) => {
            const current = block.blockId === currentBlockId;
            return (
              <li
                key={block.blockId}
                className={`roadmap__item state-${block.state}${current ? " is-current" : ""}`}
              >
                <div className="roadmap__id">{block.blockId}</div>
                <div className="roadmap__meta">
                  <span className={`pill state-${block.state}`}>
                    {blockStateLabel[block.state]}
                  </span>
                  <span className="muted">{block.owner}</span>
                </div>
                <time className="muted" dateTime={block.updatedAt}>
                  {formatUpdated(block.updatedAt)}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
