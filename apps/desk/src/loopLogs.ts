import type { GateAnswerKind } from "@loop-desk/shared";
import type { LoopPhaseId } from "./timeline";

export type LogLevel = "sys" | "stage" | "info" | "cmd" | "ok" | "warn";

export type LogPhase = LoopPhaseId | "system";

export type LoopLogLine = {
  id: string;
  seq: number;
  phase: LogPhase;
  level: LogLevel;
  text: string;
};

/** Scripted demo events — delays are relative to previous event. */
export type ScriptEvent =
  | {
      kind: "line";
      delayMs: number;
      phase: LogPhase;
      level: LogLevel;
      text: string;
    }
  | { kind: "activate"; delayMs: number; phase: LoopPhaseId }
  | { kind: "completePhase"; delayMs: number; phase: LoopPhaseId }
  | { kind: "finish"; delayMs: number };

function line(
  delayMs: number,
  phase: LogPhase,
  level: LogLevel,
  text: string,
): ScriptEvent {
  return { kind: "line", delayMs, phase, level, text };
}

/**
 * Deterministic fake-but-rich Plan → Build → Review stream for the jury demo.
 * Total ~5.5s so the happy path stays snappy and reliable.
 */
export function buildCycleScript(args: {
  cycle: number;
  kind: Exclude<GateAnswerKind, "no">;
  note?: string;
  /** RSI memory hints (preferences + past problems + STM) */
  memoryHints?: string[];
  rsiGeneration?: number;
}): ScriptEvent[] {
  const { cycle, kind, note, memoryHints = [], rsiGeneration = 0 } = args;
  const gateLabel = kind === "ok_but" ? "ok, but" : "ok";
  const noteBit =
    kind === "ok_but" && note?.trim()
      ? ` · note: “${note.trim().slice(0, 72)}${note.trim().length > 72 ? "…" : ""}”`
      : "";

  const recallLines: ScriptEvent[] = memoryHints.slice(0, 4).map((hint, i) =>
    line(i === 0 ? 200 : 160, "plan", "info", `RSI recall · ${hint}`),
  );

  return [
    line(
      0,
      "system",
      "sys",
      `[cycle ${cycle}] Gate ${gateLabel}${noteBit} — starting Plan → Build → Review`,
    ),
    line(
      80,
      "system",
      "sys",
      rsiGeneration > 0
        ? `[RSI g${rsiGeneration}] Loading STM + LTM preferences/problems`
        : `[RSI] No long-term memory yet — first lessons land after this gate`,
    ),
    { kind: "activate", delayMs: 120, phase: "plan" },
    line(80, "plan", "stage", "── Plan · Planning agent ──"),
    line(280, "plan", "cmd", "$ read .planning/loop/FOUNDER_REVIEW.md"),
    line(200, "plan", "cmd", "$ rsi recall --stm --ltm"),
    ...recallLines,
    line(300, "plan", "info", "Scoped next SPEICHE slice from gate + memory"),
    line(280, "plan", "info", "Drafting PLAN.md — Imploa client artefact in Desk preview"),
    line(
      320,
      "plan",
      "info",
      "Acceptance: live Plan→Build→Review; deliverable visible after gate",
    ),
    line(240, "plan", "ok", "✓ Plan ready — handing off to Build"),
    { kind: "completePhase", delayMs: 180, phase: "plan" },

    { kind: "activate", delayMs: 100, phase: "build" },
    line(60, "build", "stage", "── Build · Build agent (David / client-job) ──"),
    line(220, "build", "cmd", "$ git checkout -b loop/speiche-slice"),
    line(260, "build", "info", "Shipping SPEICHE landing for Desk iframe preview"),
    line(280, "build", "info", "Applying remembered preferences to this slice"),
    line(300, "build", "cmd", "$ npm run check && npm run artefact:sync"),
    line(360, "build", "ok", "✓ check green — artefact ready at :4173 / bundled fallback"),
    { kind: "completePhase", delayMs: 160, phase: "build" },

    { kind: "activate", delayMs: 100, phase: "review" },
    line(60, "review", "stage", "── Review · Review agent ──"),
    line(240, "review", "cmd", "$ git diff main...HEAD --stat"),
    line(
      280,
      "review",
      "info",
      "Diff: Plan→Build→Review console + SPEICHE iframe fit + RSI pass",
    ),
    line(
      260,
      "review",
      "info",
      "Acceptance: live logs after gate; deliverable visible in Desk",
    ),
    line(300, "review", "ok", "✓ Review complete — ready for next founder gate"),
    { kind: "completePhase", delayMs: 160, phase: "review" },
    line(
      120,
      "system",
      "sys",
      `[cycle ${cycle}] Plan → Build → Review finished · Imploa artefact up`,
    ),
    { kind: "finish", delayMs: 80 },
  ];
}

export function blockedLogLine(cycle: number): Omit<LoopLogLine, "id" | "seq"> {
  return {
    phase: "system",
    level: "warn",
    text:
      cycle > 0
        ? `[cycle ${cycle}] Gate no — loop paused on active phase`
        : "Gate no — loop blocked before Plan could start",
  };
}
