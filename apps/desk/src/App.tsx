import { useEffect, useState } from "react";
import type { BlockStatus, ClientBrief, GateAnswer, JobStatus } from "@loop-desk/shared";
import {
  normalizeClientBrief,
  planBlocksFromBrief,
  splitWorkAcrossTeam,
} from "@loop-desk/shared";
import { deriveAttention } from "./attention";
import { AgentTimeline } from "./components/AgentTimeline";
import { BriefEditor } from "./components/BriefEditor";
import { BuildDayStatusStrip } from "./components/BuildDayStatus";
import { DecisionCard } from "./components/DecisionCard";
import { LiveBuildVisual } from "./components/LiveBuildVisual";
import { ProcessMap, type MapStep } from "./components/ProcessMap";
import { RoadmapList } from "./components/RoadmapList";
import { RsiPanel } from "./components/RsiPanel";
import { SpotlightPreview } from "./components/SpotlightPreview";
import { TeamPanel } from "./components/TeamPanel";
import { TopBar } from "./components/TopBar";
import { DECISIONS, markModeFor } from "./decisions";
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

type StepRecord = { answer?: GateAnswer; reverted?: boolean };

type ContextTab = "log" | "steps" | "team" | "memory" | "brief" | "day";

const SPEICHE_EXAMPLE = {
  title: "SPEICHE — client landing page",
  summary:
    "Landing page for a Vienna bike workshop: brand, headline and one clear call to action.",
  acceptanceText:
    "Hero and headline readable on phone width\nOne clear call to action\nPreview loads in Desk (live or backup)",
};

function pickCurrentBlock(blocks: BlockStatus[]): BlockStatus | null {
  return (
    blocks.find((b) => b.state === "in_progress" || b.state === "review") ??
    blocks[0] ??
    null
  );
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
  const [contextTab, setContextTab] = useState<ContextTab>("log");
  const [memoryFresh, setMemoryFresh] = useState(false);
  const [focusOffset, setFocusOffset] = useState(0);
  const [stepRecords, setStepRecords] = useState<Record<string, StepRecord>>({});
  const {
    phases,
    status: timelineStatus,
    cycle,
    logs,
    advanceAfterGate,
    logStepChange,
  } = useLoopTimeline();

  const focusIndex = (cycle + focusOffset) % DECISIONS.length;
  const focus = DECISIONS[focusIndex];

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
      setJob(await resolveLiveJobStatus());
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
    setStepRecords({});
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
    if (contextTab !== "memory") setMemoryFresh(true);
    setStepRecords((prev) => ({ ...prev, [focus.id]: { answer } }));

    advanceAfterGate(
      answer.kind,
      answer.note,
      { memoryHints: memoryHints(nextRsi), generation: nextRsi.generation },
      (nextCycle) => {
        const f = DECISIONS[(nextCycle + focusOffset) % DECISIONS.length];
        return { subject: f.subject, branch: f.role.branch, ...f.build };
      },
    );
  }

  function jumpToStep(id: string) {
    const idx = DECISIONS.findIndex((d) => d.id === id);
    if (idx < 0) return;
    const n = DECISIONS.length;
    setFocusOffset((((idx - cycle) % n) + n) % n);
  }

  function handleReopen(id: string) {
    const d = DECISIONS.find((x) => x.id === id);
    if (!d) return;
    jumpToStep(id);
    logStepChange(`[map] Reopened step: ${d.subject} (${d.role.branch}) — other steps untouched`);
  }

  function handleRevert(id: string) {
    const d = DECISIONS.find((x) => x.id === id);
    if (!d) return;
    setStepRecords((prev) => ({ ...prev, [id]: { reverted: true } }));
    jumpToStep(id);
    logStepChange(
      `[map] $ git revert --no-edit <merge of ${d.role.branch}> — only “${d.subject}” rolled back`,
    );
  }

  function openTab(tab: ContextTab) {
    setContextTab(tab);
    if (tab === "memory") setMemoryFresh(false);
  }

  function handleLoadExample() {
    handlePlan(normalizeClientBrief({ ...SPEICHE_EXAMPLE, source: "manual" }));
  }

  function handleResetDemo() {
    clearWorkspaceAndGates();
    clearRsi();
    setHistory([]);
    setRsi(emptyRsi());
    setMemoryFresh(false);
    setStepRecords({});
    setFocusOffset(0);
    setContextTab("log");
    if (feed) {
      setBrief(feed.brief);
      setBlocks(feed.blocks);
      setPlanned(false);
    }
  }

  if (error) {
    return (
      <div className="desk desk--message">
        <p className="topbar__name">Loop Desk</p>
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
      <div className="desk desk--message">
        <p className="topbar__name">Loop Desk</p>
        <p>Loading…</p>
      </div>
    );
  }

  const markMode = markModeFor(planned, timelineStatus);
  const attention = deriveAttention({ planned, timelineStatus, focus });
  const currentBlock = pickCurrentBlock(blocks);
  const workSplit = splitWorkAcrossTeam(blocks, brief.title);
  const mapSteps: MapStep[] = DECISIONS.map((d, i) => {
    const record = stepRecords[d.id];
    let state: MapStep["state"];
    if (i === focusIndex) {
      state =
        timelineStatus === "running"
          ? "building"
          : timelineStatus === "blocked"
            ? "stuck"
            : "needs";
    } else if (record?.answer) {
      state = record.answer.kind === "no" ? "stuck" : "done";
    } else {
      state = record?.reverted ? "reverted" : "queued";
    }
    return { focus: d, state, answer: record?.answer };
  });
  const reloadKey = `c${cycle}-${timelineStatus === "running" ? "run" : "rest"}`;

  const tabs: { id: ContextTab; label: string; badge?: string }[] = [
    { id: "log", label: "Agent log" },
    { id: "steps", label: `Plan (${blocks.length})` },
    { id: "team", label: "Team" },
    {
      id: "memory",
      label: "Memory",
      badge: memoryFresh ? "updated" : rsi.generation > 0 ? `g${rsi.generation}` : undefined,
    },
    ...(planned ? [{ id: "brief" as const, label: "Edit brief" }] : []),
    { id: "day", label: "Build day" },
  ];

  return (
    <div className="desk">
      <TopBar
        jobTitle={brief.title}
        planned={planned}
        attention={attention}
        onLoadExample={handleLoadExample}
        onReset={handleResetDemo}
      />

      {planned ? (
        <ProcessMap
          steps={mapSteps}
          running={timelineStatus === "running"}
          onReopen={handleReopen}
          onRevert={handleRevert}
        />
      ) : null}

      <main className={`desk__stage desk__stage--${markMode}`}>
        <div className="desk__ask">
          {planned ? (
            <DecisionCard
              focus={focus}
              questionNo={focusIndex + 1}
              status={timelineStatus}
              cycle={cycle}
              phases={phases}
              history={history}
              onSubmit={handleGate}
            />
          ) : (
            <BriefEditor brief={brief} onPlan={handlePlan} />
          )}
        </div>

        <div className="desk__see">
          <SpotlightPreview
            focus={focus}
            mode={markMode}
            reloadKey={reloadKey}
            job={job}
            probing={probing}
            onRetry={() => void refreshJob()}
          />
          {planned ? (
            <LiveBuildVisual
              phases={phases}
              status={timelineStatus}
              cycle={cycle}
              focus={focus}
              logs={logs}
              onOpenLog={() => {
                openTab("log");
                document
                  .getElementById("desk-more")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          ) : null}
        </div>
      </main>

      <section id="desk-more" className="desk__more" aria-label="Details">
        <div className="desk__tabs" role="tablist" aria-label="Details">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={contextTab === tab.id}
              className={`desk__tab${contextTab === tab.id ? " is-active" : ""}`}
              onClick={() => openTab(tab.id)}
            >
              {tab.label}
              {tab.badge ? (
                <span
                  className={`desk__tab-badge${tab.badge === "updated" ? " is-fresh" : ""}`}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="desk__tab-panel" role="tabpanel">
          {contextTab === "log" ? (
            <AgentTimeline
              phases={phases}
              status={timelineStatus}
              cycle={cycle}
              logs={logs}
            />
          ) : null}
          {contextTab === "steps" ? (
            <RoadmapList blocks={blocks} currentBlockId={currentBlock?.blockId ?? "—"} />
          ) : null}
          {contextTab === "team" ? <TeamPanel split={workSplit} blocks={blocks} /> : null}
          {contextTab === "memory" ? <RsiPanel rsi={rsi} /> : null}
          {contextTab === "brief" && planned ? (
            <BriefEditor brief={brief} onPlan={handlePlan} />
          ) : null}
          {contextTab === "day" ? <BuildDayStatusStrip /> : null}
        </div>
      </section>
    </div>
  );
}
