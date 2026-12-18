import type { BlockStatus, ClientBrief, GateAnswer } from "@loop-desk/shared";

const GATE_KEY = "loop-desk.gate-answers";
const WORKSPACE_KEY = "loop-desk.workspace";

export type PersistedWorkspace = {
  brief: ClientBrief;
  blocks: BlockStatus[];
  plannedAt?: string;
};

function canUseStorage(): boolean {
  return typeof localStorage !== "undefined";
}

export function loadGateAnswers(): GateAnswer[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(GATE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GateAnswer[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGateAnswers(answers: GateAnswer[]): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(GATE_KEY, JSON.stringify(answers));
  } catch {
    /* quota / private mode — ignore */
  }
}

export function loadWorkspace(): PersistedWorkspace | null {
  if (!canUseStorage()) return null;
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedWorkspace;
    if (!parsed?.brief || !Array.isArray(parsed.blocks)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveWorkspace(workspace: PersistedWorkspace): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
  } catch {
    /* ignore */
  }
}

export function clearWorkspaceAndGates(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(GATE_KEY);
    localStorage.removeItem(WORKSPACE_KEY);
  } catch {
    /* ignore */
  }
}
