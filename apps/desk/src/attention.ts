import type { DecisionFocus } from "./decisions";
import type { TimelineRunStatus } from "./timeline";

export type AttentionMode = "brief" | "decision" | "working" | "blocked";

export type Attention = {
  mode: AttentionMode;
  needsYou: boolean;
  /** Short status chip, e.g. "Needs you" */
  chip: string;
  /** One sentence: what needs attention and where */
  title: string;
};

/**
 * Single top-of-desk signal: does a human need to act right now, and on what?
 */
export function deriveAttention(args: {
  planned: boolean;
  timelineStatus: TimelineRunStatus;
  focus: DecisionFocus;
}): Attention {
  const { planned, timelineStatus, focus } = args;

  if (!planned) {
    return {
      mode: "brief",
      needsYou: true,
      chip: "Needs you",
      title: "Describe the job — or press Load example",
    };
  }

  if (timelineStatus === "running") {
    return {
      mode: "working",
      needsYou: false,
      chip: "Agents building",
      title: `Nothing needs you — agents are building: ${focus.subject}`,
    };
  }

  if (timelineStatus === "blocked") {
    return {
      mode: "blocked",
      needsYou: true,
      chip: "Stopped",
      title: `Stopped at: ${focus.subject} — answer again or edit the brief`,
    };
  }

  return {
    mode: "decision",
    needsYou: true,
    chip: "Needs you",
    title: `1 decision: ${focus.subject}`,
  };
}
