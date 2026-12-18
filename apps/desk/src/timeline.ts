import type { GateAnswerKind } from "@loop-desk/shared";

export type LoopPhaseId = "plan" | "build" | "review";

export type PhaseRunState = "pending" | "active" | "done" | "blocked";

export type LoopPhase = {
  id: LoopPhaseId;
  label: string;
  agent: string;
  detail: string;
  state: PhaseRunState;
};

export type TimelineRunStatus =
  | "idle"
  | "running"
  | "complete"
  | "blocked";

export const PHASE_ORDER: LoopPhaseId[] = ["plan", "build", "review"];

export const PHASE_META: Record<
  LoopPhaseId,
  { label: string; agent: string; detail: string }
> = {
  plan: {
    label: "Plan",
    agent: "Planning agent",
    detail: "Writes the block plan and acceptance checks",
  },
  build: {
    label: "Build",
    agent: "Build agent",
    detail: "Implements on a feature branch",
  },
  review: {
    label: "Review",
    agent: "Review agent",
    detail: "Checks acceptance and gate readiness",
  },
};

/** Stub durations so jury sees Plan → Build → Review advance after a gate. */
export const PHASE_DURATIONS_MS: Record<LoopPhaseId, number> = {
  plan: 1400,
  build: 1800,
  review: 1400,
};

export function initialPhases(): LoopPhase[] {
  return PHASE_ORDER.map((id) => ({
    id,
    ...PHASE_META[id],
    state: "pending" as PhaseRunState,
  }));
}

export function timelineStatusLabel(status: TimelineRunStatus): string {
  switch (status) {
    case "idle":
      return "Waiting for a gate answer to start the loop";
    case "running":
      return "Agents advancing through the gated loop";
    case "complete":
      return "Plan → Build → Review complete for this gate";
    case "blocked":
      return "Loop paused — gate answered no";
    default:
      return "";
  }
}

export function shouldAdvanceAfterGate(kind: GateAnswerKind): boolean {
  return kind === "ok" || kind === "ok_but";
}
