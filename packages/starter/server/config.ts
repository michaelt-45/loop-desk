import { z } from "zod";

const Bool = z.preprocess(
  (v) => (typeof v === "string" ? v.toLowerCase() !== "false" : v),
  z.boolean(),
);

const Env = z.object({
  ANTHROPIC_API_KEY: z.string().default(""),
  LLM_MODE: z.enum(["live", "record", "replay"]).default("live"),
  AGENTS_ENABLED: Bool.default(true),
  MODEL_MAIN: z.string().default("claude-opus-5-5"),
  MODEL_CHEAP: z.string().default("claude-haiku-5-5"),
  MODEL_EFFORT: z.enum(["low", "medium", "high", "xhigh", "max"]).default("medium"),
  RUN_TOKEN_BUDGET: z.coerce.number().int().positive().default(200_000),
  MAX_TURNS: z.coerce.number().int().positive().default(12),
  PRICE_IN_EUR_PER_MTOK: z.coerce.number().nonnegative().default(0),
  PRICE_OUT_EUR_PER_MTOK: z.coerce.number().nonnegative().default(0),
  RECORDING_PATH: z.string().default("recordings/llm.jsonl"),
  DEMO_PIN: z.string().default(""),
  PORT: z.coerce.number().int().default(3000),
});
export type Config = z.infer<typeof Env>;

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const parsed = Env.safeParse(env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Ungültige Umgebung:\n${lines.join("\n")}\n(siehe .env.example)`);
  }
  const cfg = parsed.data;
  if (cfg.LLM_MODE !== "replay" && cfg.AGENTS_ENABLED && !cfg.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY fehlt. Setze ihn in .env, oder nutze LLM_MODE=replay / AGENTS_ENABLED=false.",
    );
  }
  return cfg;
}
