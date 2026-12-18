import { useEffect, useState } from "react";
import type { GateAnswer, JobStatus } from "@loop-desk/shared";
import { AgentTimeline } from "./components/AgentTimeline";
import { ArtefactPreview } from "./components/ArtefactPreview";
import { BriefBanner } from "./components/BriefBanner";
import { GatePanel } from "./components/GatePanel";
import { RoadmapList } from "./components/RoadmapList";
import { resolveLiveJobStatus } from "./job";
import type { DeskFeed } from "./types";
import { useLoopTimeline } from "./useLoopTimeline";

function pickCurrentBlock(feed: DeskFeed): string {
  const active = feed.blocks.find(
    (b) => b.state === "in_progress" || b.state === "review",
  );
  return active?.blockId ?? feed.blocks[0]?.blockId ?? "—";
}

export function App() {
  const [feed, setFeed] = useState<DeskFeed | null>(null);
  const [job, setJob] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GateAnswer[]>([]);
  const [probing, setProbing] = useState(false);
  const { phases, status: timelineStatus, cycle, advanceAfterGate } =
    useLoopTimeline();

  useEffect(() => {
    let cancelled = false;
    fetch("/stub-feed.json")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Stub feed HTTP ${res.status}`);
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

  async function refreshJob() {
    setProbing(true);
    try {
      const next = await resolveLiveJobStatus();
      setJob(next);
    } finally {
      setProbing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    setProbing(true);
    resolveLiveJobStatus()
      .then((next) => {
        if (!cancelled) setJob(next);
      })
      .finally(() => {
        if (!cancelled) setProbing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="shell fail-shell">
        <p className="brand">Loop Desk</p>
        <h1>Workspace feed unavailable</h1>
        <p>Stub roadmap/brief could not load. Restart Desk (`npm run desk`) and try again.</p>
        <p className="muted">{error}</p>
      </div>
    );
  }

  if (!feed) {
    return (
      <div className="shell loading-shell">
        <p className="brand">Loop Desk</p>
        <p>Loading Gate Workspace…</p>
      </div>
    );
  }

  const currentBlockId = pickCurrentBlock(feed);
  const previewJob: JobStatus = job ?? {
    state: "running",
    artefactUrl: feed.job.artefactUrl,
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="shell">
      <BriefBanner brief={feed.brief} currentBlockId={currentBlockId} />
      <AgentTimeline phases={phases} status={timelineStatus} cycle={cycle} />
      <div className="workspace">
        <RoadmapList blocks={feed.blocks} currentBlockId={currentBlockId} />
        <GatePanel
          history={history}
          onSubmit={(answer) => {
            setHistory((prev) => [answer, ...prev]);
            advanceAfterGate(answer.kind);
          }}
        />
        <ArtefactPreview
          job={previewJob}
          probing={probing}
          onRetry={() => void refreshJob()}
        />
      </div>
    </div>
  );
}
