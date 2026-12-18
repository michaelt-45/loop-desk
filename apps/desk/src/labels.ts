import type { BlockState, GateAnswerKind, JobState } from "@loop-desk/shared";

export const blockStateLabel: Record<BlockState, string> = {
  pending: "Pending",
  in_progress: "Active",
  review: "Review",
  done: "Done",
  blocked: "Blocked",
};

export const jobStateLabel: Record<JobState, string> = {
  idle: "Idle",
  running: "Running",
  ready: "Ready",
  error: "Error",
  offline: "Offline",
};

export const gateKindLabel: Record<GateAnswerKind, string> = {
  ok: "ok",
  ok_but: "ok, but",
  no: "no",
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
