import { loadConfig } from "../server/config";
import { createLlm } from "../server/llm/client";
import { type Block, buildSseMessage } from "../server/llm/replay";

export interface Scripted {
  blocks: Block[];
  stop: string;
}

// Fake-Anthropic-API: antwortet der Reihe nach, merkt sich die Request-Bodies.
export function scriptedLlm(script: Scripted[], env: Record<string, string> = {}) {
  const bodies: any[] = [];
  let i = 0;
  const fakeFetch = async (_url: any, init: any) => {
    bodies.push(JSON.parse(init.body));
    const step = script[Math.min(i++, script.length - 1)]!;
    return new Response(buildSseMessage(step.blocks, step.stop), {
      status: 200,
      headers: { "content-type": "text/event-stream" },
    });
  };
  const cfg = loadConfig({ ANTHROPIC_API_KEY: "test", LLM_MODE: "live", ...env });
  return { llm: createLlm(cfg, { fetch: fakeFetch as any }), bodies };
}
