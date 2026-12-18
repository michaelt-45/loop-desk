/**
 * Team collaboration contracts — multiple humans + agents on one project.
 * Hackathon-thin: stub split only (no auth / realtime).
 * Desk shows the split; David extends packages against these types.
 */

import type { BlockStatus } from "./types.ts";

/** Who can act on a Loop Desk project. */
export type TeamRole =
  | "owner"
  | "reviewer"
  | "builder"
  | "viewer"
  | "agent";

/** Alias matching duo handoff wording. */
export type Role = TeamRole;

export interface TeamMember {
  id: string;
  displayName: string;
  role: TeamRole;
  /** Optional handle for duo demos (e.g. michael, david). */
  handle?: string;
}

/**
 * Membership of one person/agent on a project.
 * Fixture: Michael = gate owner, David = client-job builder.
 */
export interface ProjectMembership {
  projectId: string;
  memberId: string;
  role: TeamRole;
}

/** One shared project / job workspace. */
export interface ProjectWorkspace {
  id: string;
  title: string;
  members: TeamMember[];
  memberships: ProjectMembership[];
  /** Block ids currently needing a human gate (any reviewer/owner). */
  needsHumanBlockIds?: string[];
}

/** Explicit assignment of a block to a member (human or agent). */
export interface BlockAssignment {
  blockId: string;
  /** Preferred field name (duo handoff). */
  assigneeId: string;
  roleHint?: TeamRole;
}

export type WorkSplit = {
  project: ProjectWorkspace;
  assignments: BlockAssignment[];
};

/** Demo roster — Michael owns gates; David owns client artefact builds. */
export const DEMO_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "member-michael",
    displayName: "Michael",
    role: "owner",
    handle: "michael",
  },
  {
    id: "member-david",
    displayName: "David",
    role: "builder",
    handle: "david",
  },
  {
    id: "member-plan",
    displayName: "Plan agent",
    role: "agent",
    handle: "plan",
  },
  {
    id: "member-build",
    displayName: "Build agent",
    role: "agent",
    handle: "build",
  },
  {
    id: "member-review",
    displayName: "Review agent",
    role: "agent",
    handle: "review",
  },
];

export const DEMO_PROJECT_ID = "project-demo";

export const DEMO_MEMBERSHIPS: ProjectMembership[] = [
  {
    projectId: DEMO_PROJECT_ID,
    memberId: "member-michael",
    role: "owner",
  },
  {
    projectId: DEMO_PROJECT_ID,
    memberId: "member-david",
    role: "builder",
  },
  {
    projectId: DEMO_PROJECT_ID,
    memberId: "member-plan",
    role: "agent",
  },
  {
    projectId: DEMO_PROJECT_ID,
    memberId: "member-build",
    role: "agent",
  },
  {
    projectId: DEMO_PROJECT_ID,
    memberId: "member-review",
    role: "agent",
  },
];

function memberIdForOwnerLabel(owner: string): string {
  const lower = owner.toLowerCase();
  if (lower.includes("michael") && lower.includes("david")) {
    return "member-michael";
  }
  if (lower.includes("michael")) return "member-michael";
  if (lower.includes("david")) return "member-david";
  if (lower.includes("plan")) return "member-plan";
  if (lower.includes("build")) return "member-build";
  if (lower.includes("review")) return "member-review";
  return "member-build";
}

/**
 * Deterministic work split from roadmap blocks — who owns which step.
 * Pure stub so Desk + David packages can wire the same shape.
 */
export function splitWorkAcrossTeam(
  blocks: BlockStatus[],
  projectTitle = "Client job",
): WorkSplit {
  const project: ProjectWorkspace = {
    id: DEMO_PROJECT_ID,
    title: projectTitle,
    members: DEMO_TEAM_MEMBERS,
    memberships: DEMO_MEMBERSHIPS,
    needsHumanBlockIds: blocks
      .filter((b) => b.state === "review" || b.state === "in_progress")
      .map((b) => b.blockId),
  };

  const assignments: BlockAssignment[] = blocks.map((block) => {
    const assigneeId = memberIdForOwnerLabel(block.owner);
    const member = DEMO_TEAM_MEMBERS.find((m) => m.id === assigneeId);
    return {
      blockId: block.blockId,
      assigneeId,
      roleHint: member?.role,
    };
  });

  return { project, assignments };
}

export function memberForAssignment(
  split: WorkSplit,
  blockId: string,
): TeamMember | undefined {
  const a = split.assignments.find((x) => x.blockId === blockId);
  if (!a) return undefined;
  return split.project.members.find((m) => m.id === a.assigneeId);
}
