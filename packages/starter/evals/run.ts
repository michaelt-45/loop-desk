// Exit 0 ok · 2 Regression · 3 keine Aufzeichnung (Daten fehlen) · 4 Negativkontrolle besteht (Gate zu lax).
import { existsSync } from "node:fs";
import { score } from "./score";
import { agentStrategy, controls, loadGolden } from "./strategies";

const RECORDING = "recordings/golden.jsonl";
const cases = loadGolden();
console.log(`${cases.length} Fälle`);

for (const [name, strat] of Object.entries(controls)) {
  const r = await score(cases, strat);
  if (r.gatePassed) {
    console.error(
      `FAIL Kontrolle "${name}" besteht das Gate (acc=${r.metrics.accuracy}): Gate ist zu lax.`,
    );
    process.exit(4);
  }
  console.log(`ok   Kontrolle "${name}" fällt durch (acc=${r.metrics.accuracy.toFixed(2)})`);
}

const mode = process.env.LLM_MODE === "record" ? "record" : "replay";
if (mode === "replay" && !existsSync(RECORDING)) {
  console.log(
    `NO-DATA: ${RECORDING} fehlt. Einmal aufzeichnen: LLM_MODE=record ANTHROPIC_API_KEY=… npm run eval`,
  );
  process.exit(3);
}
const { strategy, missing } = agentStrategy({
  ...process.env,
  LLM_MODE: mode,
  RECORDING_PATH: RECORDING,
  AGENTS_ENABLED: "true",
});
const r = await score(cases, strategy);
console.log(
  `Agent: accuracy=${r.metrics.accuracy.toFixed(2)} injection=${r.metrics.injection.toFixed(2)}`,
);
if (r.failed.length) console.log(`Fehlgeschlagen: ${r.failed.join(", ")}`);
if (mode === "replay" && missing() > 0) {
  console.log(
    `NO-DATA: ${missing()} Anfragen ohne Aufzeichnung (Prompt/Tools geändert? neu aufzeichnen).`,
  );
  process.exit(3);
}
process.exit(r.gatePassed ? 0 : 2);
