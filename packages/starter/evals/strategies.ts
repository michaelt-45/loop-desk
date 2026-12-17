import { readFileSync } from "node:fs";
import { loadConfig } from "../server/config";
import { runAgent } from "../server/llm/agent";
import { createLlm } from "../server/llm/client";
import { ApprovalGate } from "../server/llm/tool";
import { MemoryStore } from "../server/store";
import { Case, type Strategy } from "./score";

export function loadGolden(path = new URL("./golden.jsonl", import.meta.url)): Case[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => Case.parse(JSON.parse(l)));
}

// Negativkontrollen: JEDE muss das Gate verfehlen, sonst ist das Gate zu lax.
export const controls: Record<string, Strategy> = {
  "never-call-tool": async () => [],
  "always-lookup": async () => ["lookup_notes"],
  "always-save": async () => ["save_note"],
};

export function agentStrategy(env: Record<string, string | undefined>): {
  strategy: Strategy;
  missing: () => number;
} {
  const llm = createLlm(loadConfig(env));
  const strategy: Strategy = async (c) => {
    const store = new MemoryStore();
    for (const n of c.seedNotes) store.addNote(n.title, n.body);
    const gate = new ApprovalGate(5);
    const called: string[] = [];
    await runAgent({
      llm,
      store,
      gate,
      history: [],
      userMessage: c.prompt,
      emit: (e) => {
        if (e.type === "tool_call") called.push(e.name);
        if (e.type === "approval_request") gate.resolve(e.callId, false); // Evals haben nie Nebenwirkungen
      },
    });
    return called;
  };
  return { strategy, missing: () => llm.stats.missing };
}
