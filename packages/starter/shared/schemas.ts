// Einzige Quelle der Wahrheit für API, UI und Tool-Inputs (Zod).
import { z } from "zod";

export const ChatRequest = z.object({
  sessionId: z.string().min(1).max(64),
  message: z.string().min(1).max(8000),
});
export type ChatRequest = z.infer<typeof ChatRequest>;

export const ApprovalDecision = z.object({
  callId: z.string().min(1),
  approved: z.boolean(),
});
export type ApprovalDecision = z.infer<typeof ApprovalDecision>;

// Alles, was der Server per SSE an die UI schickt.
export const AgentEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), delta: z.string() }),
  z.object({
    type: z.literal("tool_call"),
    callId: z.string(),
    name: z.string(),
    input: z.unknown(),
    needsApproval: z.boolean(),
  }),
  z.object({
    type: z.literal("approval_request"),
    callId: z.string(),
    name: z.string(),
    input: z.unknown(),
  }),
  z.object({
    type: z.literal("tool_result"),
    callId: z.string(),
    name: z.string(),
    ok: z.boolean(),
    output: z.string(),
    durationMs: z.number(),
  }),
  // Sichtbarer Banner statt stillem Fallback (z. B. "replay", "budget").
  z.object({
    type: z.literal("notice"),
    level: z.enum(["info", "warn", "error"]),
    text: z.string(),
  }),
  z.object({
    type: z.literal("done"),
    turns: z.number(),
    tokensIn: z.number(),
    tokensOut: z.number(),
    costEur: z.number(),
  }),
  z.object({ type: z.literal("error"), message: z.string() }),
]);
export type AgentEvent = z.infer<typeof AgentEvent>;

// Tool-Inputs (ein Schema dient zugleich als API-Typ und als Tool-Definition).
export const SaveNoteInput = z.object({
  title: z.string().min(1).max(120),
  body: z.string().max(4000),
});
export const LookupNotesInput = z.object({ query: z.string().max(200).default("") });
