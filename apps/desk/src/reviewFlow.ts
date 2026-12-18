import type { GateAnswer } from "@loop-desk/shared";
import { DECISIONS, type DecisionFocus } from "./decisions";

/** One "ok, but" round: what you asked for and what agents changed in response. */
export type FixRound = { feedback: string; changes: string[] };

export type StepRecord = {
  answer?: GateAnswer;
  reverted?: boolean;
  rounds?: FixRound[];
  /** Set while agents fix this step in the background */
  fixingInBackground?: boolean;
  /** Prototype version this part was approved on */
  approvedIn?: number;
  /** Approval no longer holds because a later version changed this part */
  reopened?: { reason: string; from: number; to: number };
  /** Approval still holds after a change elsewhere */
  stillValid?: { reason: string; since: number };
  /** Notes from other parts that were applied here too */
  carried?: { subject: string; note: string }[];
};

export type FocusLines = {
  subject: string;
  branch?: string;
  plan: string;
  build: string;
  review: string;
};

const BIG_CHANGE =
  /\b(redesign|rework|rewrite|rebuild|from scratch|completely|whole|entire|new (page|section|feature|flow)|backend|api|neu|komplett|ganz)\b/i;

/** Big changes run in the background so the next part can be asked meanwhile. */
export function isLongFix(note: string): boolean {
  return note.trim().length > 120 || BIG_CHANGE.test(note);
}

export function changesForFeedback(focus: DecisionFocus, note: string): string[] {
  return [
    `Change requested on the ${focus.subject}: “${note}”`,
    "Simulated fix — the agents report it done, the preview is not re-rendered",
    `Check again: ${focus.checkBeforeAnswer[0]}`,
  ];
}

export function isApproved(record: StepRecord | undefined): boolean {
  return record?.answer?.kind === "ok";
}

/** Next step that still needs a decision, after `fromId`, skipping `exclude`. */
export function nextOpenStep(
  fromId: string,
  records: Record<string, StepRecord>,
  exclude: string[] = [],
  parts: DecisionFocus[] = DECISIONS,
): DecisionFocus | null {
  const start = parts.findIndex((d) => d.id === fromId);
  for (let i = 1; i <= parts.length; i++) {
    const d = parts[(start + i) % parts.length];
    if (exclude.includes(d.id)) continue;
    if (!isApproved(records[d.id])) return d;
  }
  return null;
}

export function buildLines(focus: DecisionFocus): FocusLines {
  return { subject: focus.subject, branch: focus.role.branch, ...focus.build };
}

export function fixLines(focus: DecisionFocus, note: string): FocusLines {
  return {
    subject: focus.subject,
    branch: focus.role.branch,
    plan: `Fix first: your feedback on the ${focus.subject} — “${note}”`,
    build: `Applying your feedback to the ${focus.subject}`,
    review: `Re-checking the ${focus.subject} against your note`,
  };
}

export function backgroundReadyLines(focus: DecisionFocus, note: string): FocusLines {
  return {
    subject: focus.subject,
    branch: focus.role.branch,
    plan: `Background fix finished: ${focus.subject}`,
    build: `Merging the fix for “${note}” into the preview`,
    review: `Re-checking the ${focus.subject} before showing it to you again`,
  };
}

export type GateOutcome = {
  records: Record<string, StepRecord>;
  /** Next step to show; null when every part is approved */
  next: DecisionFocus | null;
  lines: FocusLines | null;
  backgroundFixId: string | null;
  /** How this answer was handled, for the waiting card */
  mode: "advance" | "fix-now" | "fix-background" | "stopped" | "all-done";
};

/**
 * Decide what happens after an answer on `focus`:
 * - ok → next open part (a finished background fix comes first)
 * - ok, but → fix this same part first and show it again;
 *   big changes go to the background and the next part is asked meanwhile
 * - no → stay on this part
 */
export function resolveGate(args: {
  focus: DecisionFocus;
  answer: GateAnswer;
  records: Record<string, StepRecord>;
  backgroundFixId: string | null;
  parts?: DecisionFocus[];
}): GateOutcome {
  const { focus, answer, backgroundFixId } = args;
  const parts = args.parts ?? DECISIONS;
  const prev = args.records[focus.id] ?? {};

  if (answer.kind === "no") {
    return {
      records: { ...args.records, [focus.id]: { ...prev, answer } },
      next: focus,
      lines: null,
      backgroundFixId,
      mode: "stopped",
    };
  }

  if (answer.kind === "ok_but") {
    const note = answer.note?.trim() ?? "";
    const round: FixRound = { feedback: note, changes: changesForFeedback(focus, note) };
    const rounds = [...(prev.rounds ?? []), round];
    const canDefer = isLongFix(note) && !backgroundFixId;
    const recordsNow = {
      ...args.records,
      [focus.id]: { answer, rounds, reverted: false, fixingInBackground: canDefer },
    };
    if (canDefer) {
      const other = nextOpenStep(focus.id, recordsNow, [focus.id], parts);
      if (other) {
        return {
          records: recordsNow,
          next: other,
          lines: buildLines(other),
          backgroundFixId: focus.id,
          mode: "fix-background",
        };
      }
    }
    return {
      records: { ...recordsNow, [focus.id]: { ...recordsNow[focus.id], fixingInBackground: false } },
      next: focus,
      lines: fixLines(focus, note),
      backgroundFixId,
      mode: "fix-now",
    };
  }

  const records = {
    ...args.records,
    [focus.id]: { ...prev, answer, reverted: false, fixingInBackground: false },
  };

  if (backgroundFixId && backgroundFixId !== focus.id) {
    const ready = parts.find((d) => d.id === backgroundFixId);
    if (ready) {
      const lastNote = (records[ready.id]?.rounds ?? []).slice(-1)[0]?.feedback ?? "";
      return {
        records: { ...records, [ready.id]: { ...records[ready.id], fixingInBackground: false } },
        next: ready,
        lines: backgroundReadyLines(ready, lastNote),
        backgroundFixId: null,
        mode: "advance",
      };
    }
  }

  const next = nextOpenStep(focus.id, records, [], parts);
  return {
    records,
    next,
    lines: next ? buildLines(next) : null,
    backgroundFixId: null,
    mode: next ? "advance" : "all-done",
  };
}
