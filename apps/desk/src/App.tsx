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
import { BuildDayStatusStrip } from "./components/BuildDayStatus";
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

type ContextTab = "steps" | "team" | "memory" | "brief";

function pickCurrentBlock(blocks: BlockStatus[]): BlockStatus | null {
  return (
    blocks.find((b) => b.state === "in_progress" || b.state === "review") ??
    blocks[0] ??
    null
  );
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
  const [contextTab, setContextTab] = useState<ContextTab>("steps");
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
    setContextTab("steps");
    saveWorkspace({
      brief: nextBrief,
      blocks: nextBlocks,
      plannedAt: new Date().toISOString(),
    });
    window.setTimeout(() => {
      document
        .getElementById("gate-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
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

    // Jury beat: after a decision, surface Memory so RSI learning is visible.
    setContextTab("memory");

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
    setContextTab("steps");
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

  const currentBlock = pickCurrentBlock(blocks);
  const currentBlockId = currentBlock?.blockId ?? "—";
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

  const tabs: { id: ContextTab; label: string }[] = [
    { id: "steps", label: "Steps" },
    { id: "team", label: "Team" },
    { id: "memory", label: "Memory" },
    ...(planned ? [{ id: "brief" as const, label: "Edit brief" }] : []),
  ];

  return (
    <div className="shell shell--dash">
      <div className="board">
        <NeedsYouBar attention={attention} />
        <BuildDayStatusStrip />

        <header className="board__head">
          <BriefBanner
            brief={brief}
            currentBlockId={currentBlockId}
            planned={planned}
          />
          <DemoControls
            onLoadExample={handleLoadExample}
            onReset={handleResetDemo}
          />
        </header>

        <StoryRail steps={storySteps} />

        <div
          className={`board__stage${focusGate ? " is-focus-gate" : ""}${focusBrief ? " is-focus-brief" : ""}`}
        >
          <section className="board__action" aria-label="Primary action">
            {planned ? (
              <GatePanel
                history={history}
                brief={brief}
                currentBlock={currentBlock}
                cycle={cycle}
                timelineStatus={timelineStatus}
                onSubmit={handleGate}
              />
            ) : (
              <BriefEditor brief={brief} onPlan={handlePlan} />
            )}
          </section>
          <section
            className={`board__result${timelineStatus === "running" ? " is-agents-live" : ""}`}
            aria-label="Agents and result"
          >
            <AgentTimeline
              phases={phases}
              status={timelineStatus}
              cycle={cycle}
              logs={logs}
            />
            <ArtefactPreview
              job={previewJob}
              probing={probing}
              onRetry={() => void refreshJob()}
            />
          </section>
        </div>

        <section className="board__context" aria-label="Project context">
          <div className="board__tabs" role="tablist" aria-label="Context">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={contextTab === tab.id}
                className={`board__tab${contextTab === tab.id ? " is-active" : ""}`}
                onClick={() => setContextTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="board__tab-panel" role="tabpanel">
            {contextTab === "steps" ? (
              <RoadmapList blocks={blocks} currentBlockId={currentBlockId} />
            ) : null}
            {contextTab === "team" ? (
              <TeamPanel split={workSplit} blocks={blocks} />
            ) : null}
            {contextTab === "memory" ? <RsiPanel rsi={rsi} /> : null}
            {contextTab === "brief" && planned ? (
              <BriefEditor brief={brief} onPlan={handlePlan} />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
