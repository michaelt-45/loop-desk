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
  Role,
  TeamMember,
  ProjectMembership,
  ProjectWorkspace,
  BlockAssignment,
  WorkSplit,
} from "./team.ts";

export {
  briefSeed,
  normalizeClientBrief,
  planBlocksFromBrief,
} from "./plan.ts";

export {
  DEMO_TEAM_MEMBERS,
  DEMO_PROJECT_ID,
  DEMO_MEMBERSHIPS,
  splitWorkAcrossTeam,
  memberForAssignment,
} from "./team.ts";
