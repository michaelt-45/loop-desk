import type { TimelineRunStatus } from "./timeline";

export type AttentionMode = "brief" | "decision" | "working" | "blocked" | "idle";

export type Attention = {
  mode: AttentionMode;
  needsYou: boolean;
  title: string;
  detail: string;
  cta?: string;
  targetId?: string;
  /** Demo identity line, e.g. "You · Michael · Owner" */
  youAre?: string;
};

/**
 * Single top-of-desk signal: does a human need to act right now?
 */
export function deriveAttention(args: {
  planned: boolean;
  timelineStatus: TimelineRunStatus;
  youAre?: string;
}): Attention {
  const { planned, timelineStatus, youAre = "You · Michael · Owner (gates)" } =
    args;

  if (!planned) {
    return {
      mode: "brief",
      needsYou: true,
      title: "Needs you: write the job brief",
      detail:
        "Describe what should change (website, process, or product). Then create work steps — agents do the building.",
      cta: "Go to job brief",
      targetId: "brief-panel",
      youAre,
    };
  }

  if (timelineStatus === "running") {
    return {
      mode: "working",
      needsYou: false,
      title: "Agents are working — nothing needed from you",
      detail:
        "Watch Plan → Build → Review. David and agents ship the slice; you will be asked again at the next checkpoint.",
      youAre,
    };
  }

  if (timelineStatus === "blocked") {
    return {
      mode: "blocked",
      needsYou: true,
      title: "Needs you: loop stopped",
      detail:
        "You answered no. That problem is in RSI memory. Adjust the brief or send ok / ok, but to continue smarter.",
      cta: "Go to your decision",
      targetId: "gate-panel",
      youAre,
    };
  }

  if (timelineStatus === "complete") {
    return {
      mode: "decision",
      needsYou: true,
      title: "Needs you: review the result",
      detail:
        "Cycle done. Approve, request changes, or stop — your answer updates preferences and past problems for the team.",
      cta: "Go to your decision",
      targetId: "gate-panel",
      youAre,
    };
  }

  // idle + planned
  return {
    mode: "decision",
    needsYou: true,
    title: "Needs you: your decision",
    detail:
      "Early prototypes are fine. Send ok to continue, ok but… to teach a fix, or no to stop — RSI remembers either way.",
    cta: "Go to your decision",
    targetId: "gate-panel",
    youAre,
  };
}
