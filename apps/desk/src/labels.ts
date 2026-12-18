import type { BlockState, GateAnswerKind, JobState } from "@loop-desk/shared";

export const blockStateLabel: Record<BlockState, string> = {
  pending: "Queued",
  in_progress: "In progress",
  review: "Needs review",
  done: "Done",
  blocked: "Blocked",
};

export const jobStateLabel: Record<JobState, string> = {
  idle: "Not started",
  running: "Building",
  ready: "Ready to preview",
  error: "Error",
  offline: "Offline",
};

export const gateKindLabel: Record<GateAnswerKind, string> = {
  ok: "Approved",
  ok_but: "Change requested",
  no: "Stopped",
};

export const phaseStateLabel: Record<
  "pending" | "active" | "done" | "blocked",
  string
> = {
  pending: "Pending",
  active: "Active",
  done: "Done",
  blocked: "Blocked",
};
