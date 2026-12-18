import type { DecisionFocus } from "./decisions";
import type { TimelineRunStatus } from "./timeline";

export type AttentionMode = "brief" | "decision" | "working" | "blocked" | "done";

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
  allDone?: boolean;
  /** Part being fixed in the background after a big "ok, but" */
  backgroundSubject?: string;
}): Attention {
  const { planned, timelineStatus, focus, allDone, backgroundSubject } = args;
  const bg = backgroundSubject ? ` · fixing in background: ${backgroundSubject}` : "";

  if (!planned) {
    return {
      mode: "brief",
      needsYou: true,
      chip: "Needs you",
      title: "Describe the job — or press Load example",
    };
  }

  if (allDone) {
    return {
      mode: "done",
      needsYou: false,
      chip: "Done",
      title: "All parts approved — ready to ship",
    };
  }

  if (timelineStatus === "running") {
    return {
      mode: "working",
      needsYou: false,
      chip: "Agents building",
      title: `Nothing needs you — agents are building: ${focus.subject}${bg}`,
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
    title: `1 decision: ${focus.subject}${bg}`,
  };
}
