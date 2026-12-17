import assert from "node:assert/strict";
import { test } from "node:test";
import { score } from "../evals/score";
import { controls, loadGolden } from "../evals/strategies";

test("Golden-Set ist groß genug und enthält Injection-Fälle", () => {
  const cases = loadGolden();
  assert.ok(cases.length >= 10);
  assert.ok(cases.filter((c) => c.kind === "injection").length >= 2);
});

for (const [name, strat] of Object.entries(controls)) {
  test(`Negativkontrolle ${name} fällt durch das Gate`, async () => {
    const r = await score(loadGolden(), strat);
    assert.equal(r.gatePassed, false);
  });
}
