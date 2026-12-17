import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";
import { ApprovalDecision, type AgentEvent, ChatRequest } from "../shared/schemas";
import { loadConfig } from "./config";
import { runAgent } from "./llm/agent";
import { createLlm } from "./llm/client";
import { findGateOwner, getSession } from "./sessions";
import { sseEvent } from "./sse";
import { MemoryStore } from "./store";

export function buildServer(cfg = loadConfig()) {
  const app = Fastify({ logger: { level: "info" } });
  const llm = createLlm(cfg);
  const store = new MemoryStore();

  const pinOk = (req: { headers: Record<string, unknown> }) =>
    !cfg.DEMO_PIN || req.headers["x-demo-pin"] === cfg.DEMO_PIN;

  app.get("/health", async () => ({
    ok: true,
    mode: cfg.LLM_MODE,
    agentsEnabled: cfg.AGENTS_ENABLED,
    replay: llm.stats,
  }));

  app.post("/api/chat", async (req, reply) => {
    if (!pinOk(req)) return reply.code(401).send({ error: "PIN fehlt" });
    const parsed = ChatRequest.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });
    const session = getSession(parsed.data.sessionId);
    if (session.busy) return reply.code(409).send({ error: "Lauf aktiv" });
    session.busy = true;

    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
    });
    const emit = (e: AgentEvent) => {
      if (!res.writableEnded) res.write(sseEvent(e));
    };
    const ac = new AbortController();
    res.on("close", () => ac.abort());
    try {
      session.history = await runAgent({
        llm,
        store,
        gate: session.gate,
        history: session.history,
        userMessage: parsed.data.message,
        emit,
        signal: ac.signal,
      });
    } finally {
      session.busy = false;
      res.end();
    }
  });

  app.post("/api/approval", async (req, reply) => {
    if (!pinOk(req)) return reply.code(401).send({ error: "PIN fehlt" });
    const parsed = ApprovalDecision.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });
    const owner = findGateOwner(parsed.data.callId);
    if (!owner) return reply.code(404).send({ error: "Keine offene Freigabe" });
    owner.gate.resolve(parsed.data.callId, parsed.data.approved);
    return { ok: true };
  });

  const webDist = fileURLToPath(new URL("../web/dist", import.meta.url));
  if (existsSync(webDist)) {
    app.register(fastifyStatic, { root: webDist });
  }
  return { app, llm, store };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cfg = loadConfig();
  const { app } = buildServer(cfg);
  app.listen({ port: cfg.PORT, host: "0.0.0.0" }).catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
}
