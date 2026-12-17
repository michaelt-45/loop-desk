import type { History } from "./llm/agent";
import { ApprovalGate } from "./llm/tool";

interface Session {
  history: History;
  gate: ApprovalGate;
  busy: boolean;
}

const sessions = new Map<string, Session>();

export function getSession(id: string): Session {
  let s = sessions.get(id);
  if (!s) {
    s = { history: [], gate: new ApprovalGate(), busy: false };
    sessions.set(id, s);
  }
  return s;
}

export function findGateOwner(callId: string): Session | undefined {
  for (const s of sessions.values()) if (s.gate.pendingIds.includes(callId)) return s;
  return undefined;
}
