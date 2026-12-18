import { useEffect, useState } from "react";
import type { GateAnswer } from "@loop-desk/shared";
import { ArtefactPreview } from "./components/ArtefactPreview";
import { BriefBanner } from "./components/BriefBanner";
import { GatePanel } from "./components/GatePanel";
import { RoadmapList } from "./components/RoadmapList";
import type { DeskFeed } from "./types";

function pickCurrentBlock(feed: DeskFeed): string {
  const active = feed.blocks.find(
    (b) => b.state === "in_progress" || b.state === "review",
  );
  return active?.blockId ?? feed.blocks[0]?.blockId ?? "—";
}

export function App() {
  const [feed, setFeed] = useState<DeskFeed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GateAnswer[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/stub-feed.json")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Stub-Feed HTTP ${res.status}`);
        return (await res.json()) as DeskFeed;
      })
      .then((data) => {
        if (!cancelled) setFeed(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="shell fail-shell">
        <p className="brand">Loop Desk</p>
        <h1>Feed nicht ladbar</h1>
        <p>{error}</p>
      </div>
    );
  }

  if (!feed) {
    return (
      <div className="shell loading-shell">
        <p className="brand">Loop Desk</p>
        <p>Workspace lädt…</p>
      </div>
    );
  }

  const currentBlockId = pickCurrentBlock(feed);

  return (
    <div className="shell">
      <BriefBanner brief={feed.brief} currentBlockId={currentBlockId} />
      <div className="workspace">
        <RoadmapList blocks={feed.blocks} currentBlockId={currentBlockId} />
        <GatePanel
          history={history}
          onSubmit={(answer) => setHistory((prev) => [answer, ...prev])}
        />
        <ArtefactPreview job={feed.job} />
      </div>
    </div>
  );
}
