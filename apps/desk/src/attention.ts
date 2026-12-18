import type { TimelineRunStatus } from "./timeline";

export type AttentionMode = "brief" | "decision" | "working" | "blocked" | "idle";

export type Attention = {
  mode: AttentionMode;
  needsYou: boolean;
  title: string;
  detail: string;
  cta?: string;
  targetId?: string;
};

/**
 * Single top-of-desk signal: does a human need to act right now?
 */
export function deriveAttention(args: {
  planned: boolean;
  timelineStatus: TimelineRunStatus;
}): Attention {
  const { planned, timelineStatus } = args;

  if (!planned) {
    return {
      mode: "brief",
      needsYou: true,
      title: "Needs you: write the job brief",
      detail:
        "Describe what should be built (website, process, or product change). Then create work steps.",
      cta: "Go to job brief",
      targetId: "brief-panel",
    };
  }

  if (timelineStatus === "running") {
    return {
      mode: "working",
      needsYou: false,
      title: "Agents are working — nothing needed from you",
      detail: "Watch Plan → Build → Review. You will be asked again when a checkpoint is ready.",
    };
  }

  if (timelineStatus === "blocked") {
    return {
      mode: "blocked",
      needsYou: true,
      title: "Needs you: loop stopped",
      detail: "You answered no. Adjust the brief or send ok / ok, but to continue with improvements applied.",
      cta: "Go to your decision",
      targetId: "gate-panel",
    };
  }

  if (timelineStatus === "complete") {
    return {
      mode: "decision",
      needsYou: true,
      title: "Needs you: review the result",
      detail: "Agents finished a cycle. Approve, request changes, or stop — your answer improves the next loop (RSI).",
      cta: "Go to your decision",
      targetId: "gate-panel",
    };
  }

  // idle + planned
  return {
    mode: "decision",
    needsYou: true,
    title: "Needs you: your decision",
    detail: "Send ok, ok but…, or no. Early prototypes are fine — say yes to keep going.",
    cta: "Go to your decision",
    targetId: "gate-panel",
  };
}
