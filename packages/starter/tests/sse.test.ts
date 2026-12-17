import assert from "node:assert/strict";
import { test } from "node:test";
import { sseEvent } from "../server/sse";

test("SSE-Frames sind reines ASCII und parsebar", () => {
  const frame = sseEvent({ type: "text", delta: "Größe ü ✓" });
  assert.match(frame, /^data: .*\n\n$/s);
  assert.ok([...frame].every((c) => c.charCodeAt(0) < 128));
  assert.equal(JSON.parse(frame.slice(6)).delta, "Größe ü ✓");
});
