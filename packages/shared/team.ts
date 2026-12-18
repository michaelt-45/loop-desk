/**
 * Team collaboration contracts — multiple humans + agents on one project.
 * Desk shows the split; client-job / future sync can attach real identity later.
 */

import type { BlockStatus } from "./types.ts";

/** Who can act on a Loop Desk project. */
export type TeamRole =
  | "owner"
  | "reviewer"
  | "builder"
  | "viewer"
  | "agent";

export interface TeamMember {
  id: string;
  displayName: string;
  role: TeamRole;
  /** Optional handle for duo demos (e.g. michael, david). */
  handle?: string;
}

/** One shared project / job workspace. */
export interface ProjectWorkspace {
  id: string;
  title: string;
  members: TeamMember[];
  /** Block ids currently needing a human gate (any reviewer/owner). */
  needsHumanBlockIds?: string[];
}

/** Explicit assignment of a block to a member (human or agent). */
export interface BlockAssignment {
  blockId: string;
  memberId: string;
  roleHint?: TeamRole;
}

export type WorkSplit = {
  project: ProjectWorkspace;
  assignments: BlockAssignment[];
};

const DEFAULT_MEMBERS: TeamMember[] = [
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
    id: "project-demo",
    title: projectTitle,
    members: DEFAULT_MEMBERS,
    needsHumanBlockIds: blocks
      .filter((b) => b.state === "review" || b.state === "in_progress")
      .map((b) => b.blockId),
  };

  const assignments: BlockAssignment[] = blocks.map((block) => {
    const memberId = memberIdForOwnerLabel(block.owner);
    const member = DEFAULT_MEMBERS.find((m) => m.id === memberId);
    return {
      blockId: block.blockId,
      memberId,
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
  return split.project.members.find((m) => m.id === a.memberId);
}
