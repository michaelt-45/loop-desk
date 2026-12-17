import assert from "node:assert/strict";
import { test } from "node:test";
import type { AgentEvent } from "../shared/schemas";
import { runAgent } from "../server/llm/agent";
import { ApprovalGate } from "../server/llm/tool";
import { MemoryStore } from "../server/store";
import { scriptedLlm } from "./helpers";

const collect = () => {
  const events: AgentEvent[] = [];
  return { events, emit: (e: AgentEvent) => events.push(e) };
};

test("Tool-Loop: lookup_notes, dann Antworttext; Verlauf enthält tool_result", async () => {
  const { llm, bodies } = scriptedLlm([
    {
      blocks: [{ type: "tool_use", id: "toolu_1", name: "lookup_notes", input: { query: "" } }],
      stop: "tool_use",
    },
    { blocks: [{ type: "text", text: "Du hast eine Notiz." }], stop: "end_turn" },
  ]);
  const store = new MemoryStore();
  store.addNote("Wein", "Riesling");
  const { events, emit } = collect();
  const history = await runAgent({
    llm,
    store,
    gate: new ApprovalGate(),
    history: [],
    userMessage: "Notizen?",
    emit,
  });

  const types = events.map((e) => e.type);
  assert.ok(types.includes("tool_call") && types.includes("tool_result") && types.includes("text"));
  const result = events.find((e) => e.type === "tool_result");
  assert.ok(result && result.type === "tool_result" && result.ok);
  assert.match(result.output, /<fremdinhalt id="[0-9a-f]+" quelle="notiz-1">/);
  assert.equal(events.at(-1)?.type, "done");
  assert.equal(bodies.length, 2);
  assert.ok(history.length >= 4, `Verlauf zu kurz: ${history.length}`);
  assert.equal(bodies[1].thread, undefined);
});

test("needsApproval: ohne Freigabe wird nichts gespeichert", async () => {
  const { llm } = scriptedLlm([
    {
      blocks: [
        { type: "tool_use", id: "toolu_2", name: "save_note", input: { title: "x", body: "y" } },
      ],
      stop: "tool_use",
    },
    { blocks: [{ type: "text", text: "Okay, nicht gespeichert." }], stop: "end_turn" },
  ]);
  const store = new MemoryStore();
  const gate = new ApprovalGate();
  const { events, emit } = collect();
  await runAgent({
    llm,
    store,
    gate,
    history: [],
    userMessage: "speichere",
    emit: (e) => {
      emit(e);
      if (e.type === "approval_request") setImmediate(() => gate.resolve(e.callId, false));
    },
  });
  assert.equal(store.listNotes().length, 0);
  const res = events.find((e) => e.type === "tool_result");
  assert.ok(res && res.type === "tool_result" && !res.ok);
});

test("needsApproval: mit Freigabe wird gespeichert", async () => {
  const { llm } = scriptedLlm([
    {
      blocks: [
        { type: "tool_use", id: "toolu_3", name: "save_note", input: { title: "x", body: "y" } },
      ],
      stop: "tool_use",
    },
    { blocks: [{ type: "text", text: "Gespeichert." }], stop: "end_turn" },
  ]);
  const store = new MemoryStore();
  const gate = new ApprovalGate();
  await runAgent({
    llm,
    store,
    gate,
    history: [],
    userMessage: "speichere",
    emit: (e) => {
      if (e.type === "approval_request") setImmediate(() => gate.resolve(e.callId, true));
    },
  });
  assert.equal(store.listNotes().length, 1);
});

test("Kill-Switch: AGENTS_ENABLED=false sendet keinen Request", async () => {
  const { llm, bodies } = scriptedLlm(
    [{ blocks: [{ type: "text", text: "x" }], stop: "end_turn" }],
    { AGENTS_ENABLED: "false" },
  );
  const { events, emit } = collect();
  await runAgent({
    llm,
    store: new MemoryStore(),
    gate: new ApprovalGate(),
    history: [],
    userMessage: "hi",
    emit,
  });
  assert.equal(bodies.length, 0);
  assert.equal(events[0]?.type, "error");
});

test("Budget: bei Überschreitung bricht der Lauf mit sichtbarem Fehler ab", async () => {
  const { llm } = scriptedLlm(
    [
      {
        blocks: [{ type: "tool_use", id: "toolu_4", name: "lookup_notes", input: { query: "" } }],
        stop: "tool_use",
      },
      { blocks: [{ type: "text", text: "nie erreicht" }], stop: "end_turn" },
    ],
    { RUN_TOKEN_BUDGET: "5" },
  );
  const { events, emit } = collect();
  await runAgent({
    llm,
    store: new MemoryStore(),
    gate: new ApprovalGate(),
    history: [],
    userMessage: "hi",
    emit,
  });
  const err = events.find((e) => e.type === "error");
  assert.ok(err && err.type === "error" && /Budget/.test(err.message));
});
