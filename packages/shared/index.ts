/**
 * @loop-desk/shared — public contract exports.
 */
export type {
  ArtefactUrl,
  BriefSource,
  ClientBrief,
  BlockState,
  BlockStatus,
  GateAnswerKind,
  GateAnswer,
  JobState,
  JobStatus,
} from "./types.ts";

export type {
  TeamRole,
  TeamMember,
  ProjectWorkspace,
  BlockAssignment,
  WorkSplit,
} from "./team.ts";

export {
  briefSeed,
  normalizeClientBrief,
  planBlocksFromBrief,
} from "./plan.ts";

export { splitWorkAcrossTeam, memberForAssignment } from "./team.ts";
