import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { wrapUntrusted } from "../server/llm/fremdinhalt";
import { buildSseMessage, createRecordingFetch, recordingKey } from "../server/llm/replay";

test("Aufzeichnungsschlüssel ignoriert Umschlag-IDs, model und max_tokens", () => {
  const mk = (id: string, model: string) => ({
    model,
    max_tokens: 1,
    system: "s",
    tools: [{ name: "t" }],
    messages: [{ role: "user", content: wrapUntrusted("x", "q", id) }],
  });
  assert.equal(recordingKey(mk("aaaa", "m1")), recordingKey(mk("bbbb", "m2")));
});

test("record schreibt, replay liefert; fehlende Aufzeichnung wird gezählt", async () => {
  const path = join(mkdtempSync(join(tmpdir(), "rec-")), "r.jsonl");
  const body = JSON.stringify({
    system: "s",
    messages: [{ role: "user", content: "hi" }],
    stream: true,
  });
  const sse = buildSseMessage([{ type: "text", text: "Hallo" }], "end_turn");
  const real = async () =>
    new Response(sse, { status: 200, headers: { "content-type": "text/event-stream" } });

  const stats = { hits: 0, missing: 0 };
  const rec = createRecordingFetch({ mode: "record", path, realFetch: real as any, stats });
  const r1 = await rec("https://x/v1/messages", { body });
  assert.equal(await r1.text(), sse);
  assert.equal(readFileSync(path, "utf8").trim().split("\n").length, 1);

  const rep = createRecordingFetch({ mode: "replay", path, stats });
  assert.equal(await (await rep("https://x/v1/messages", { body })).text(), sse);
  assert.equal(stats.hits, 1);

  const other = JSON.stringify({
    system: "s",
    messages: [{ role: "user", content: "anders" }],
    stream: true,
  });
  const miss = await (await rep("https://x/v1/messages", { body: other })).text();
  assert.match(miss, /keine Aufzeichnung/);
  assert.equal(stats.missing, 1);
});

test("replay verweigert fremde URLs", async () => {
  const f = createRecordingFetch({
    mode: "replay",
    path: "/nonexistent",
    stats: { hits: 0, missing: 0 },
  });
  await assert.rejects(() => f("https://example.com/other", {}));
});
