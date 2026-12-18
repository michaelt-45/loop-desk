import { useEffect, useState } from "react";
import type { BlockStatus, ClientBrief, GateAnswer, JobStatus } from "@loop-desk/shared";
import {
  normalizeClientBrief,
  planBlocksFromBrief,
  splitWorkAcrossTeam,
} from "@loop-desk/shared";
import { deriveAttention } from "./attention";
import { AgentTimeline } from "./components/AgentTimeline";
import { ArtefactPreview } from "./components/ArtefactPreview";
import { BriefBanner } from "./components/BriefBanner";
import { BriefEditor } from "./components/BriefEditor";
import { DemoControls } from "./components/DemoControls";
import { GatePanel } from "./components/GatePanel";
import { NeedsYouBar } from "./components/NeedsYouBar";
import { RoadmapList } from "./components/RoadmapList";
import { RsiPanel } from "./components/RsiPanel";
import { StoryRail, type StoryStepId } from "./components/StoryRail";
import { TeamPanel } from "./components/TeamPanel";
import { resolveLiveJobStatus } from "./job";
import {
  clearWorkspaceAndGates,
  loadGateAnswers,
  loadWorkspace,
  saveGateAnswers,
  saveWorkspace,
} from "./persist";
import {
  clearRsi,
  emptyRsi,
  learnFromGate,
  loadRsi,
  memoryHints,
  saveRsi,
  type RsiState,
} from "./rsi";
import type { DeskFeed } from "./types";
import { useLoopTimeline } from "./useLoopTimeline";

function pickCurrentBlock(blocks: BlockStatus[]): string {
  const active = blocks.find(
    (b) => b.state === "in_progress" || b.state === "review",
  );
  return active?.blockId ?? blocks[0]?.blockId ?? "—";
}

function storyCurrent(args: {
  planned: boolean;
  history: GateAnswer[];
}): StoryStepId {
  if (!args.planned) return "brief";
  if (args.history.length === 0) return "gate";
  return "artefact";
}

export function App() {
  const [feed, setFeed] = useState<DeskFeed | null>(null);
  const [brief, setBrief] = useState<ClientBrief | null>(null);
  const [blocks, setBlocks] = useState<BlockStatus[]>([]);
  const [planned, setPlanned] = useState(false);
  const [job, setJob] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GateAnswer[]>(() => loadGateAnswers());
  const [rsi, setRsi] = useState<RsiState>(() => loadRsi());
  const [probing, setProbing] = useState(false);
  const {
    phases,
    status: timelineStatus,
    cycle,
    logs,
    advanceAfterGate,
  } = useLoopTimeline();

  useEffect(() => {
    let cancelled = false;
    const saved = loadWorkspace();
    fetch("/stub-feed.json")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Stub feed HTTP ${res.status}`);
        return (await res.json()) as DeskFeed;
      })
      .then((data) => {
        if (cancelled) return;
        setFeed(data);
        if (saved?.brief && saved.blocks?.length) {
          setBrief(saved.brief);
          setBlocks(saved.blocks);
          setPlanned(true);
        } else {
          setBrief(data.brief);
          setBlocks(data.blocks);
          setPlanned(false);
        }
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

  function handlePlan(nextBrief: ClientBrief) {
    const nextBlocks = planBlocksFromBrief(nextBrief);
    setBrief(nextBrief);
    setBlocks(nextBlocks);
    setPlanned(true);
    saveWorkspace({
      brief: nextBrief,
      blocks: nextBlocks,
      plannedAt: new Date().toISOString(),
    });
  }

  function handleGate(answer: GateAnswer) {
    const nextRsi = learnFromGate(rsi, answer);
    setRsi(nextRsi);
    saveRsi(nextRsi);

    setHistory((prev) => {
      const next = [answer, ...prev];
      saveGateAnswers(next);
      return next;
    });

    advanceAfterGate(answer.kind, answer.note, {
      memoryHints: memoryHints(nextRsi),
      generation: nextRsi.generation,
    });
  }

  function handleLoadExample() {
    if (!feed) return;
    const example = normalizeClientBrief({
      title: "Internal onboarding process refresh",
      summary:
        "Replace the scattered onboarding checklist with one gated Loop Desk job — HR reviews, IT builds the guide, agents draft the steps.",
      acceptanceText:
        "Work steps split across Michael (gates) and David (artefact)\nNeeds-you bar shows when a human must decide\nRSI remembers preference notes for the next cycle\nDeliverable preview visible in Desk",
      source: "manual",
    });
    handlePlan(example);
  }

  function handleResetDemo() {
    clearWorkspaceAndGates();
    clearRsi();
    setHistory([]);
    setRsi(emptyRsi());
    if (feed) {
      setBrief(feed.brief);
      setBlocks(feed.blocks);
      setPlanned(false);
    }
  }

  if (error) {
    return (
      <div className="shell fail-shell">
        <div className="brand-mark">
          <p className="brand">Loop Desk</p>
          <span className="brand-mark__tag">Review desk</span>
        </div>
        <h1>Could not load the demo</h1>
        <p>
          Restart Desk with <code>npm run desk</code> (or <code>npm run demo</code>) and
          refresh.
        </p>
        <p className="muted">{error}</p>
      </div>
    );
  }

  if (!feed || !brief) {
    return (
      <div className="shell loading-shell">
        <div className="brand-mark">
          <p className="brand">Loop Desk</p>
          <span className="brand-mark__tag">Review desk</span>
        </div>
        <p>Loading Loop Desk…</p>
      </div>
    );
  }

  const currentBlockId = pickCurrentBlock(blocks);
  const previewJob: JobStatus = job ?? {
    state: "running",
    artefactUrl: feed.job.artefactUrl,
    updatedAt: new Date().toISOString(),
  };
  const jobReady =
    previewJob.state === "ready" || previewJob.state === "running";
  const currentStep = storyCurrent({ planned, history });
  const attention = deriveAttention({ planned, timelineStatus });
  const workSplit = splitWorkAcrossTeam(blocks, brief.title);
  const focusGate = attention.needsYou && attention.mode === "decision";
  const focusBrief = attention.needsYou && attention.mode === "brief";

  const storySteps = [
    {
      id: "brief" as const,
      label: "Brief",
      hint: planned ? brief.title : "What should change?",
      done: Boolean(brief.title),
      current: currentStep === "brief",
    },
    {
      id: "blocks" as const,
      label: "Steps",
      hint: blocks.length ? `${blocks.length} · ${currentBlockId}` : "Plan the job",
      done: blocks.length > 0,
      current: currentStep === "blocks",
    },
    {
      id: "gate" as const,
      label: "Decide",
      hint: history.length
        ? `${history.length} saved · RSI g${rsi.generation}`
        : "ok / ok, but / no",
      done: history.length > 0,
      current: currentStep === "gate",
    },
    {
      id: "artefact" as const,
      label: "Result",
      hint: jobReady ? "Preview ready" : "Offline",
      done: jobReady,
      current: currentStep === "artefact",
    },
  ];

  return (
    <div className="shell shell--dash">
      <NeedsYouBar attention={attention} />

      <BriefBanner
        brief={brief}
        currentBlockId={currentBlockId}
        planned={planned}
      />

      <StoryRail steps={storySteps} />

      <div
        className={`dash-main${focusGate ? " dash-main--focus-gate" : ""}${focusBrief ? " dash-main--focus-brief" : ""}`}
      >
        <div className="dash-main__primary">
          {planned ? (
            <GatePanel history={history} onSubmit={handleGate} />
          ) : (
            <BriefEditor brief={brief} onPlan={handlePlan} />
          )}
        </div>
        <div className="dash-main__secondary">
          <ArtefactPreview
            job={previewJob}
            probing={probing}
            onRetry={() => void refreshJob()}
          />
          <AgentTimeline
            phases={phases}
            status={timelineStatus}
            cycle={cycle}
            logs={logs}
          />
        </div>
      </div>

      {planned ? (
        <details className="dash-drawer" open={false}>
          <summary>Edit job brief</summary>
          <BriefEditor brief={brief} onPlan={handlePlan} />
        </details>
      ) : null}

      <details className="dash-drawer" open={timelineStatus === "running"}>
        <summary>
          Work steps · team · memory
          <span className="dash-drawer__hint">
            {blocks.length} steps · RSI g{rsi.generation}
          </span>
        </summary>
        <div className="dash-drawer__grid">
          <RoadmapList blocks={blocks} currentBlockId={currentBlockId} />
          <TeamPanel split={workSplit} blocks={blocks} />
          <RsiPanel rsi={rsi} />
        </div>
      </details>

      <details className="dash-drawer dash-drawer--tools">
        <summary>Demo helpers</summary>
        <DemoControls
          onLoadExample={handleLoadExample}
          onReset={handleResetDemo}
        />
      </details>
    </div>
  );
}
