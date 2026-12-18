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
    <section className="panel panel--roadmap" aria-labelledby="roadmap-heading">
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Progress</span>
          <h2 id="roadmap-heading">Blocks</h2>
        </div>
        <p>BlockStatus list — planned from the brief (deterministic stub).</p>
      </header>
      {blocks.length === 0 ? (
        <div className="empty" role="status">
          <p>
            No blocks yet. Paste or edit a ClientBrief and click{" "}
            <strong>Plan blocks from brief</strong> — agents will outline the loop.
          </p>
        </div>
      ) : (
        <ol className="roadmap">
          {blocks.map((block) => {
            const current = block.blockId === currentBlockId;
            return (
              <li
                key={block.blockId}
                className={`roadmap__item state-${block.state}${current ? " is-current" : ""}`}
                aria-current={current ? "step" : undefined}
              >
                <div className="roadmap__id">{block.blockId}</div>
                <div className="roadmap__body">
                  {block.goal ? <p className="roadmap__goal">{block.goal}</p> : null}
                  <div className="roadmap__meta">
                    <span className={`pill state-${block.state}`}>
                      {blockStateLabel[block.state]}
                    </span>
                    <span className="muted">{block.owner}</span>
                  </div>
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
