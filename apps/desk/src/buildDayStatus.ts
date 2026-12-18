/**
 * Hackathon build-day overview for the Desk board.
 * Edit this object when something lands or closes — keep labels short.
 */

export type BuildDayBucket = "done" | "open" | "nice";

export type BuildDayItem = {
  id: string;
  label: string;
};

export type BuildDayStatus = {
  /** Europe/Vienna clock note for the jury day */
  updated: string;
  done: BuildDayItem[];
  open: BuildDayItem[];
  nice: BuildDayItem[];
};

export const BUILD_DAY_STATUS: BuildDayStatus = {
  updated: "2026-12-18 · ~15:40 Europe/Vienna",
  done: [
    { id: "mvp", label: "Loop Desk MVP" },
    { id: "logs", label: "Live agent logs" },
    { id: "fallback", label: "Offline SPEICHE fallback" },
    { id: "mazed", label: "Mazed import" },
    { id: "needs-rsi", label: "Needs-you + RSI memory" },
    { id: "team", label: "Team stubs" },
    { id: "demo", label: "Demo host live" },
    { id: "prs-18-19", label: "PRs #18/#19 on main" },
    { id: "status-strip", label: "Build-day status on Desk" },
    { id: "pr-21", label: "PR #21 polish on main" },
    { id: "pr-17", label: "PR #17 SPEICHE iframe fit" },
    { id: "attention-board", label: "Attention-first board + marked preview" },
    { id: "process-map", label: "Process map · revert one step" },
  ],
  open: [
    {
      id: "submit",
      label: "Event submit · cursoraustria.com/submit by 18:00",
    },
    { id: "freeze", label: "Soft freeze ~17:15" },
    { id: "rehearse", label: "Live demo rehearse" },
  ],
  nice: [{ id: "david-inbox", label: "David inbox check" }],
};

export const BUILD_DAY_BUCKET_LABEL: Record<BuildDayBucket, string> = {
  done: "Done",
  open: "Open",
  nice: "Nice",
};
