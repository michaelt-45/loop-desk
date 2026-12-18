/**
 * Loop Desk shared contracts (A+B Hybrid).
 * Thin stubs so desk + client-job can build in parallel.
 */

/** URL of the visible client artefact (landing/preview). */
export type ArtefactUrl = string;

export type BriefSource = "manual" | "mazed";

/** Client intake that starts a loop job. */
export interface ClientBrief {
  id: string;
  title: string;
  summary: string;
  acceptance: string[];
  source?: BriefSource;
}

export type BlockState =
  | "pending"
  | "in_progress"
  | "review"
  | "done"
  | "blocked";

/** Roadmap/block progress for desk status. */
export interface BlockStatus {
  blockId: string;
  state: BlockState;
  owner: string;
  updatedAt: string;
  /** Short agent-planned goal for this block (optional). */
  goal?: string;
}

/** Human gate reply: ok | ok_but | no (+ optional note). */
export type GateAnswerKind = "ok" | "ok_but" | "no";

export interface GateAnswer {
  kind: GateAnswerKind;
  note?: string;
  at?: string;
}

export type JobState =
  | "idle"
  | "running"
  | "ready"
  | "error"
  | "offline";

/** Client-job status consumed by desk (preview / fail-graceful). */
export interface JobStatus {
  state: JobState;
  artefactUrl?: ArtefactUrl;
  error?: string;
  updatedAt?: string;
}
