// Laufzeit-Agent-Loop: Tool Runner des SDK + Hooks (Log, Freigabe, Budget, maxTurns).
import { readFileSync } from "node:fs";
import type { AgentEvent } from "../../shared/schemas";
import type { Store } from "../store";
import { BudgetExhausted, type Llm } from "./client";
import { type ApprovalGate, runContext } from "./tool";
import { tools } from "./tools";

const SYSTEM = readFileSync(new URL("./prompts/system.md", import.meta.url), "utf8");

export type History = any[];

export interface RunArgs {
  llm: Llm;
  store: Store;
  gate: ApprovalGate;
  history: History;
  userMessage: string;
  emit: (e: AgentEvent) => void;
  signal?: AbortSignal;
}

export async function runAgent(a: RunArgs): Promise<History> {
  const { llm, emit } = a;
  if (!llm.enabled) {
    emit({ type: "error", message: "LLM gesperrt (AGENTS_ENABLED=false)." });
    return a.history;
  }
  if (llm.cfg.LLM_MODE === "replay") {
    emit({
      type: "notice",
      level: "warn",
      text: "Replay-Modus: Antworten stammen aus der Aufzeichnung.",
    });
  }
  const budget = llm.newRun();
  const missingBefore = llm.stats.missing;
  let turns = 0;
  const messages: History = [...a.history, { role: "user", content: a.userMessage }];
  try {
    await runContext.run({ emit, gate: a.gate, store: a.store }, async () => {
      const runner = llm.client.beta.messages.toolRunner(
        {
          model: llm.model("main"),
          max_tokens: 4096,
          system: SYSTEM,
          messages,
          tools,
          stream: true,
          thread: false,
          max_iterations: llm.cfg.MAX_TURNS,
          output_config: { effort: llm.cfg.MODEL_EFFORT },
        },
        { signal: a.signal },
      );
      for await (const stream of runner) {
        stream.on("text", (delta) => emit({ type: "text", delta }));
        const msg = await stream.finalMessage();
        turns++;
        budget.add(msg.usage);
        if (msg.stop_reason === "max_tokens") {
          emit({
            type: "notice",
            level: "warn",
            text: "Antwort wurde wegen max_tokens abgeschnitten.",
          });
        }
        if (msg.stop_reason === "refusal") {
          emit({ type: "notice", level: "warn", text: "Das Modell hat die Anfrage abgelehnt." });
        }
        budget.assertOpen();
      }
      messages.splice(0, messages.length, ...(runner.params.messages as History));
    });
  } catch (e) {
    const text =
      e instanceof BudgetExhausted ? e.message : e instanceof Error ? e.message : String(e);
    emit({ type: "error", message: text });
    return a.history;
  }
  if (llm.stats.missing > missingBefore) {
    emit({
      type: "notice",
      level: "warn",
      text: "Replay: für diese Anfrage fehlt eine Aufzeichnung.",
    });
  }
  emit({
    type: "done",
    turns,
    tokensIn: budget.tokensIn,
    tokensOut: budget.tokensOut,
    costEur: budget.costEur,
  });
  return messages;
}
