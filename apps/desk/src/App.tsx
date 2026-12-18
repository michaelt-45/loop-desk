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
import { ChatDesk } from "./components/ChatDesk";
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
import { resolveGate, type GateOutcome, type StepRecord } from "./reviewFlow";
import { useLoopTimeline } from "./useLoopTimeline";

type ContextTab = "log" | "steps" | "team" | "memory" | "brief";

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
  const [view, setView] = useState<"chat" | "board">("chat");
  const [contextTab, setContextTab] = useState<ContextTab>("log");
  const [memoryFresh, setMemoryFresh] = useState(false);
  const [focusId, setFocusId] = useState(DECISIONS[0].id);
  const [backgroundFixId, setBackgroundFixId] = useState<string | null>(null);
  const [flowMode, setFlowMode] = useState<GateOutcome["mode"] | null>(null);
  const [runLines, setRunLines] = useState<GateOutcome["lines"]>(null);
  const [stepRecords, setStepRecords] = useState<Record<string, StepRecord>>({});
  const {
    phases,
    status: timelineStatus,
    cycle,
    logs,
    advanceAfterGate,
    logStepChange,
    reset: resetTimeline,
  } = useLoopTimeline();

  const focusIndex = Math.max(0, DECISIONS.findIndex((d) => d.id === focusId));
  const focus = DECISIONS[focusIndex];
  const backgroundFix = DECISIONS.find((d) => d.id === backgroundFixId) ?? null;

  useEffect(() => {
    let cancelled = false;
    const saved = loadWorkspace();
    if (saved?.brief && saved.blocks?.length) {
      setBrief(saved.brief);
      setBlocks(saved.blocks);
      setPlanned(true);
    }
    fetch("/stub-feed.json")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Stub feed HTTP ${res.status}`);
        return (await res.json()) as DeskFeed;
      })
      .then((data) => {
        if (cancelled) return;
        setFeed(data);
        if (!(saved?.brief && saved.blocks?.length)) {
          setBrief(data.brief);
          setBlocks(data.blocks);
          setPlanned(false);
        }
      })
      .catch((err: unknown) => {
        if (cancelled || (saved?.brief && saved.blocks?.length)) return;
        setError(err instanceof Error ? err.message : String(err));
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
    resetFlow();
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

    const outcome = resolveGate({ focus, answer, records: stepRecords, backgroundFixId });
    setStepRecords(outcome.records);
    setBackgroundFixId(outcome.backgroundFixId);
    setFlowMode(outcome.mode);
    if (outcome.mode === "all-done") return;
    if (outcome.next) setFocusId(outcome.next.id);

    const lines = outcome.lines;
    setRunLines(lines);
    advanceAfterGate(
      answer.kind,
      answer.note,
      { memoryHints: memoryHints(nextRsi), generation: nextRsi.generation },
      lines ? () => lines : undefined,
    );
  }

  function resetFlow() {
    resetTimeline();
    setStepRecords({});
    setFocusId(DECISIONS[0].id);
    setBackgroundFixId(null);
    setFlowMode(null);
    setRunLines(null);
  }

  function jumpToStep(id: string) {
    setFocusId(id);
    setFlowMode(null);
    setRunLines(null);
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
    setStepRecords((prev) => ({
      ...prev,
      [id]: { rounds: prev[id]?.rounds, reverted: true },
    }));
    if (backgroundFixId === id) setBackgroundFixId(null);
    jumpToStep(id);
    logStepChange(
      `[map] Approval withdrawn: “${d.subject}” — earlier answer stays in history (simulation, no git revert)`,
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
    resetFlow();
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
  const allDone = flowMode === "all-done";
  const attention = deriveAttention({
    planned,
    timelineStatus,
    focus,
    allDone,
    backgroundSubject: backgroundFix?.subject,
  });
  const currentBlock = pickCurrentBlock(blocks);
  const workSplit = splitWorkAcrossTeam(blocks, brief.title);
  const mapSteps: MapStep[] = DECISIONS.map((d, i) => {
    const record = stepRecords[d.id];
    let state: MapStep["state"];
    if (i === focusIndex && !allDone) {
      state =
        timelineStatus === "running"
          ? "building"
          : timelineStatus === "blocked"
            ? "stuck"
            : "needs";
    } else if (record?.fixingInBackground) {
      state = "fixing";
    } else if (record?.answer) {
      state =
        record.answer.kind === "no"
          ? "stuck"
          : record.answer.kind === "ok_but"
            ? "recheck"
            : "done";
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
  ];

  const viewBar = (
    <nav className="viewbar" aria-label="View">
      <span className="viewbar__brand">
        <span className="topbar__logo" aria-hidden="true">
          LD
        </span>
        Loop Desk
        <span className="viewbar__sim" title="Agents, builds and fixes are scripted for the demo">
          Demo · simulated agents
        </span>
      </span>
      <button
        type="button"
        className="viewbar__link"
        onClick={() => setView(view === "chat" ? "board" : "chat")}
      >
        {view === "chat" ? "Details" : "← Back to chat"}
      </button>
    </nav>
  );

  if (view === "chat") {
    return (
      <div className="desk desk--chat">
        {viewBar}
        <ChatDesk />
      </div>
    );
  }

  return (
    <div className="desk">
      {viewBar}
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
          {planned && brief && !/speiche/i.test(brief.title) ? (
            <p className="sim-note" role="note">
              These checks belong to the SPEICHE example, not to “{brief.title}”. Your own tasks are
              checked against their own criteria in the chat.
            </p>
          ) : null}
          {planned ? (
            <DecisionCard
              focus={focus}
              questionNo={focusIndex + 1}
              status={timelineStatus}
              cycle={cycle}
              phases={phases}
              history={history}
              rounds={stepRecords[focus.id]?.rounds ?? []}
              flowMode={flowMode}
              backgroundSubject={backgroundFix?.subject}
              allDone={allDone}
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
              runLines={runLines}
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
        </div>
      </section>
    </div>
  );
}
