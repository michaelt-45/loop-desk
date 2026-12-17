// Tool-Definition mit Pflicht-Schutz: Log → UI, Freigabe-Gate (needsApproval), Fehler sichtbar.
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import type { AgentEvent } from "../../shared/schemas";
import type { Store } from "../store";
import { betaZodTool } from "./client";

export class ApprovalGate {
  private pending = new Map<string, (ok: boolean) => void>();
  constructor(private readonly timeoutMs = 120_000) {}

  request(callId: string): Promise<boolean> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(callId);
        resolve(false);
      }, this.timeoutMs);
      this.pending.set(callId, (ok) => {
        clearTimeout(timer);
        resolve(ok);
      });
    });
  }

  resolve(callId: string, approved: boolean): boolean {
    const fn = this.pending.get(callId);
    if (!fn) return false;
    this.pending.delete(callId);
    fn(approved);
    return true;
  }

  get pendingIds(): string[] {
    return [...this.pending.keys()];
  }
}

export interface RunContext {
  emit: (e: AgentEvent) => void;
  gate: ApprovalGate;
  store: Store;
}

export const runContext = new AsyncLocalStorage<RunContext>();

export interface ToolSpec<S extends z.ZodType> {
  name: string;
  description: string;
  inputSchema: S;
  // Nach außen wirkende Tools (senden, schreiben, bezahlen) brauchen Freigabe.
  needsApproval?: boolean;
  run: (input: z.infer<S>, ctx: RunContext) => Promise<string> | string;
}

export function defineTool<S extends z.ZodType>(spec: ToolSpec<S>) {
  return betaZodTool({
    name: spec.name,
    description: spec.description,
    inputSchema: spec.inputSchema,
    run: async (input, toolCtx) => {
      const ctx = runContext.getStore();
      if (!ctx) throw new Error("Tool außerhalb eines Agentenlaufs aufgerufen");
      const callId = toolCtx?.toolUse?.id ?? randomUUID();
      const needsApproval = spec.needsApproval === true;
      const started = Date.now();
      ctx.emit({ type: "tool_call", callId, name: spec.name, input, needsApproval });
      const finish = (ok: boolean, output: string) => {
        ctx.emit({
          type: "tool_result",
          callId,
          name: spec.name,
          ok,
          output,
          durationMs: Date.now() - started,
        });
        return output;
      };
      if (needsApproval) {
        ctx.emit({ type: "approval_request", callId, name: spec.name, input });
        const approved = await ctx.gate.request(callId);
        if (!approved)
          return finish(false, "ABGELEHNT: Der Nutzer hat diese Aktion nicht freigegeben.");
      }
      try {
        return finish(true, await spec.run(input, ctx));
      } catch (e) {
        return finish(false, `Fehler: ${e instanceof Error ? e.message : String(e)}`);
      }
    },
  });
}
