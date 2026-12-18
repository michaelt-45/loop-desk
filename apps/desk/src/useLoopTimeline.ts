import { useEffect, useRef, useState } from "react";
import type { GateAnswerKind } from "@loop-desk/shared";
import {
  initialPhases,
  PHASE_DURATIONS_MS,
  PHASE_ORDER,
  shouldAdvanceAfterGate,
  type LoopPhase,
  type LoopPhaseId,
  type TimelineRunStatus,
} from "./timeline";

function setPhaseState(
  phases: LoopPhase[],
  id: LoopPhaseId,
  state: LoopPhase["state"],
): LoopPhase[] {
  return phases.map((p) => (p.id === id ? { ...p, state } : p));
}

/**
 * Stub Plan → Build → Review advances after an ok / ok, but gate.
 * Timers are demo-only so the jury sees the multi-agent loop without a terminal.
 */
export function useLoopTimeline() {
  const [phases, setPhases] = useState<LoopPhase[]>(initialPhases);
  const [status, setStatus] = useState<TimelineRunStatus>("idle");
  const [cycle, setCycle] = useState(0);
  const timers = useRef<number[]>([]);

  function clearTimers() {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }

  useEffect(() => () => clearTimers(), []);

  function runCycle() {
    clearTimers();
    setStatus("running");
    setPhases(
      initialPhases().map((p) =>
        p.id === "plan" ? { ...p, state: "active" } : p,
      ),
    );

    let elapsed = 0;
    for (let i = 0; i < PHASE_ORDER.length; i++) {
      const id = PHASE_ORDER[i];
      const duration = PHASE_DURATIONS_MS[id];
      const nextId = PHASE_ORDER[i + 1];

      const doneAt = window.setTimeout(() => {
        setPhases((prev) => {
          let next = setPhaseState(prev, id, "done");
          if (nextId) next = setPhaseState(next, nextId, "active");
          return next;
        });
        if (!nextId) setStatus("complete");
      }, elapsed + duration);

      timers.current.push(doneAt);
      elapsed += duration;
    }
  }

  function advanceAfterGate(kind: GateAnswerKind) {
    if (kind === "no") {
      clearTimers();
      setStatus("blocked");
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

    setCycle((n) => n + 1);
    runCycle();
  }

  return { phases, status, cycle, advanceAfterGate };
}
