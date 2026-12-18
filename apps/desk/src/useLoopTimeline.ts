import { useEffect, useRef, useState } from "react";
import type { GateAnswerKind } from "@loop-desk/shared";
import {
  blockedLogLine,
  buildCycleScript,
  type LoopLogLine,
  type ScriptEvent,
} from "./loopLogs";
import {
  initialPhases,
  shouldAdvanceAfterGate,
  type LoopPhase,
  type LoopPhaseId,
  type TimelineRunStatus,
} from "./timeline";

type FocusLines = { subject: string; branch?: string; plan: string; build: string; review: string };

function setPhaseState(
  phases: LoopPhase[],
  id: LoopPhaseId,
  state: LoopPhase["state"],
): LoopPhase[] {
  return phases.map((p) => (p.id === id ? { ...p, state } : p));
}

/**
 * Live Plan → Build → Review demo loop: streams scripted console lines and
 * advances phase nodes after an ok / ok, but gate.
 */
export function useLoopTimeline() {
  const [phases, setPhases] = useState<LoopPhase[]>(initialPhases);
  const [status, setStatus] = useState<TimelineRunStatus>("idle");
  const [cycle, setCycle] = useState(0);
  const [logs, setLogs] = useState<LoopLogLine[]>([]);
  const timers = useRef<number[]>([]);
  const seqRef = useRef(0);
  const cycleRef = useRef(0);

  function clearTimers() {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }

  useEffect(() => () => clearTimers(), []);

  function pushLog(partial: Omit<LoopLogLine, "id" | "seq">) {
    seqRef.current += 1;
    const seq = seqRef.current;
    const line: LoopLogLine = {
      id: `log-${seq}`,
      seq,
      ...partial,
    };
    setLogs((prev) => [...prev, line]);
  }

  function scheduleScript(events: ScriptEvent[]) {
    clearTimers();
    let elapsed = 0;

    for (const event of events) {
      elapsed += event.delayMs;
      const at = elapsed;
      const timer = window.setTimeout(() => {
        switch (event.kind) {
          case "line":
            pushLog({
              phase: event.phase,
              level: event.level,
              text: event.text,
            });
            break;
          case "activate":
            setPhases((prev) => setPhaseState(prev, event.phase, "active"));
            break;
          case "completePhase":
            setPhases((prev) => setPhaseState(prev, event.phase, "done"));
            break;
          case "finish":
            setStatus("complete");
            break;
          default:
            break;
        }
      }, at);
      timers.current.push(timer);
    }
  }

  function runCycle(
    kind: Exclude<GateAnswerKind, "no">,
    note?: string,
    rsi?: { memoryHints: string[]; generation: number },
    focusFor?: (cycle: number) => FocusLines,
  ) {
    const nextCycle = cycleRef.current + 1;
    cycleRef.current = nextCycle;
    setCycle(nextCycle);
    setStatus("running");
    setPhases(initialPhases());
    setLogs([]);
    seqRef.current = 0;

    scheduleScript(
      buildCycleScript({
        cycle: nextCycle,
        kind,
        note,
        memoryHints: rsi?.memoryHints,
        rsiGeneration: rsi?.generation,
        focus: focusFor?.(nextCycle),
      }),
    );
  }

  function advanceAfterGate(
    kind: GateAnswerKind,
    note?: string,
    rsi?: { memoryHints: string[]; generation: number },
    focusFor?: (cycle: number) => FocusLines,
  ) {
    if (kind === "no") {
      clearTimers();
      setStatus("blocked");
      pushLog(blockedLogLine(cycleRef.current));
      if (rsi && rsi.generation > 0) {
        pushLog({
          phase: "system",
          level: "warn",
          text: `[RSI g${rsi.generation}] Stored problem in LTM — re-plan with memory`,
        });
      }
      setPhases((prev) => {
        const hasActive = prev.some((p) => p.state === "active");
        if (hasActive) {
          return prev.map((p) =>
            p.state === "active" ? { ...p, state: "blocked" } : p,
          );
        }
        return prev.map((p) =>
          p.id === "plan" ? { ...p, state: "blocked" } : p,
        );
      });
      return;
    }

    if (!shouldAdvanceAfterGate(kind)) return;

    runCycle(kind, note, rsi, focusFor);
  }

  /** Log a step change. Looking at a step never lifts a stop; answering it again does. */
  function logStepChange(text: string) {
    pushLog({ phase: "system", level: "sys", text });
  }

  /** New or reset project: drop pending lines so nothing from the old run leaks in. */
  function reset() {
    clearTimers();
    cycleRef.current = 0;
    seqRef.current = 0;
    setCycle(0);
    setStatus("idle");
    setPhases(initialPhases());
    setLogs([]);
  }

  return { phases, status, cycle, logs, advanceAfterGate, logStepChange, reset };
}
