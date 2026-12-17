// Record/Replay auf Transportebene (Port der Idee aus kontorist modelle_attrappe.py).
// Schlüssel = SHA-256 über system + messages + Tool-Namen, ohne zufällige Umschlag-IDs.
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { stripEnvelopeIds } from "./fremdinhalt";

export interface RecordedResponse {
  key: string;
  status: number;
  contentType: string;
  body: string;
  model?: string;
}

export function recordingKey(body: any): string {
  const tools = Array.isArray(body?.tools) ? body.tools.map((t: any) => t?.name ?? t?.type) : [];
  const canonical = JSON.stringify({
    system: body?.system ?? null,
    messages: body?.messages ?? [],
    tools,
  });
  return createHash("sha256").update(stripEnvelopeIds(canonical)).digest("hex");
}

export function loadRecording(path: string): Map<string, RecordedResponse> {
  const out = new Map<string, RecordedResponse>();
  if (!existsSync(path)) return out;
  const lines = readFileSync(path, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    try {
      const r = JSON.parse(line) as RecordedResponse;
      if (typeof r.key !== "string" || typeof r.body !== "string") throw new Error("Form");
      out.set(r.key, r);
    } catch {
      throw new Error(`Aufzeichnung ${path}: ungültige Zeile ${i + 1}`);
    }
  });
  return out;
}

export type Block =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: unknown };

export interface Usage {
  input: number;
  output: number;
}

const ev = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

// Baut einen gültigen Anthropic-Stream (für Tests und den „Aufzeichnung fehlt“-Fallback).
export function buildSseMessage(
  blocks: Block[],
  stopReason: string,
  usage: Usage = { input: 10, output: 5 },
): string {
  let out = ev("message_start", {
    type: "message_start",
    message: {
      id: "msg_replay",
      type: "message",
      role: "assistant",
      model: "replay",
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: usage.input, output_tokens: 1 },
    },
  });
  blocks.forEach((b, index) => {
    if (b.type === "text") {
      out += ev("content_block_start", {
        type: "content_block_start",
        index,
        content_block: { type: "text", text: "" },
      });
      out += ev("content_block_delta", {
        type: "content_block_delta",
        index,
        delta: { type: "text_delta", text: b.text },
      });
    } else {
      out += ev("content_block_start", {
        type: "content_block_start",
        index,
        content_block: { type: "tool_use", id: b.id, name: b.name, input: {} },
      });
      out += ev("content_block_delta", {
        type: "content_block_delta",
        index,
        delta: { type: "input_json_delta", partial_json: JSON.stringify(b.input) },
      });
    }
    out += ev("content_block_stop", { type: "content_block_stop", index });
  });
  out += ev("message_delta", {
    type: "message_delta",
    delta: { stop_reason: stopReason, stop_sequence: null },
    usage: { output_tokens: usage.output },
  });
  out += ev("message_stop", { type: "message_stop" });
  return out;
}

export function buildJsonMessage(
  blocks: Block[],
  stopReason: string,
  usage: Usage = { input: 10, output: 5 },
) {
  return {
    id: "msg_replay",
    type: "message",
    role: "assistant",
    model: "replay",
    content: blocks.map((b) =>
      b.type === "text" ? b : { type: "tool_use", id: b.id, name: b.name, input: b.input },
    ),
    stop_reason: stopReason,
    stop_sequence: null,
    usage: { input_tokens: usage.input, output_tokens: usage.output },
  };
}

export interface ReplayStats {
  hits: number;
  missing: number;
}

export type FetchLike = (input: any, init?: any) => Promise<Response>;

export function createRecordingFetch(opts: {
  mode: "live" | "record" | "replay";
  path: string;
  realFetch?: FetchLike;
  stats: ReplayStats;
}): FetchLike {
  const real: FetchLike = opts.realFetch ?? ((i, n) => fetch(i, n));
  if (opts.mode === "live") return real;
  const recorded =
    opts.mode === "replay" ? loadRecording(opts.path) : new Map<string, RecordedResponse>();
  const isMessages = (input: any) => String(input?.url ?? input).includes("/v1/messages");
  const parseBody = (init: any) => {
    try {
      return typeof init?.body === "string" ? JSON.parse(init.body) : {};
    } catch {
      return {};
    }
  };

  return async (input, init) => {
    if (!isMessages(input)) {
      if (opts.mode === "replay") throw new Error("Replay-Modus: nur /v1/messages ist erlaubt");
      return real(input, init);
    }
    const body = parseBody(init);
    const key = recordingKey(body);
    if (opts.mode === "record") {
      const res = await real(input, init);
      const text = await res.text();
      if (res.ok) {
        mkdirSync(dirname(opts.path), { recursive: true });
        const line: RecordedResponse = {
          key,
          status: res.status,
          contentType: res.headers.get("content-type") ?? "application/json",
          body: text,
          model: body?.model,
        };
        appendFileSync(opts.path, `${JSON.stringify(line)}\n`);
      }
      return new Response(text, { status: res.status, headers: res.headers });
    }
    const hit = recorded.get(key);
    if (hit) {
      opts.stats.hits++;
      return new Response(hit.body, {
        status: hit.status,
        headers: { "content-type": hit.contentType },
      });
    }
    // Aufzeichnung fehlt: minimale gültige Antwort, aber sichtbar gezählt (kein stiller Fallback).
    opts.stats.missing++;
    const blocks: Block[] = [
      { type: "text", text: "[Replay: keine Aufzeichnung für diese Anfrage]" },
    ];
    if (body?.stream) {
      return new Response(buildSseMessage(blocks, "end_turn"), {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      });
    }
    return new Response(JSON.stringify(buildJsonMessage(blocks, "end_turn")), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
}
