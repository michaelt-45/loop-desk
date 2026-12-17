// EINZIGER Ort mit SDK-Import. Modelle aus Env, Budget pro Lauf, Kill-Switch, Kosten.
import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "../config";
import { createRecordingFetch, type FetchLike, type ReplayStats } from "./replay";

export { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";

export class LlmDisabled extends Error {
  constructor() {
    super("LLM gesperrt (AGENTS_ENABLED=false)");
  }
}
export class BudgetExhausted extends Error {
  constructor(used: number, budget: number) {
    super(`Token-Budget erschöpft (${used}/${budget})`);
  }
}

export interface UsageLike {
  input_tokens?: number | null;
  output_tokens?: number | null;
}

export class RunBudget {
  tokensIn = 0;
  tokensOut = 0;
  constructor(
    private readonly budget: number,
    private readonly priceIn: number,
    private readonly priceOut: number,
  ) {}

  add(usage: UsageLike | undefined) {
    this.tokensIn += usage?.input_tokens ?? 0;
    this.tokensOut += usage?.output_tokens ?? 0;
  }
  get used() {
    return this.tokensIn + this.tokensOut;
  }
  get costEur() {
    return (this.tokensIn * this.priceIn + this.tokensOut * this.priceOut) / 1_000_000;
  }
  assertOpen() {
    if (this.used >= this.budget) throw new BudgetExhausted(this.used, this.budget);
  }
}

export interface Llm {
  client: Anthropic;
  cfg: Config;
  stats: ReplayStats;
  enabled: boolean;
  model(purpose: "main" | "cheap"): string;
  newRun(): RunBudget;
}

export function createLlm(cfg: Config, opts: { fetch?: FetchLike } = {}): Llm {
  const stats: ReplayStats = { hits: 0, missing: 0 };
  const fetchImpl = createRecordingFetch({
    mode: cfg.LLM_MODE,
    path: cfg.RECORDING_PATH,
    realFetch: opts.fetch,
    stats,
  });
  const client = new Anthropic({
    apiKey: cfg.ANTHROPIC_API_KEY || "replay-no-key",
    fetch: fetchImpl as any,
    maxRetries: 2,
  });
  return {
    client,
    cfg,
    stats,
    enabled: cfg.AGENTS_ENABLED,
    model: (purpose) => (purpose === "main" ? cfg.MODEL_MAIN : cfg.MODEL_CHEAP),
    newRun: () =>
      new RunBudget(cfg.RUN_TOKEN_BUDGET, cfg.PRICE_IN_EUR_PER_MTOK, cfg.PRICE_OUT_EUR_PER_MTOK),
  };
}
