import type {
  ArtefactUrl,
  BlockStatus,
  ClientBrief,
  GateAnswer,
  JobStatus,
} from "@loop-desk/shared";

/** Stub feed shape loaded by desk (JSON today; live later). */
export interface DeskFeed {
  brief: ClientBrief;
  blocks: BlockStatus[];
  job: JobStatus;
}

export type { ArtefactUrl, BlockStatus, ClientBrief, GateAnswer, JobStatus };
