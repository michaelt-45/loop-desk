/**
 * Deterministic mock intake when MAZED_API_KEY is unset (jury-safe offline).
 */

import type { ClientBrief } from "@loop-desk/shared";
import { toClientBrief, type MazedTranscriptInput } from "./parse.ts";

/** Demo transcript used when the caller sends an empty body. */
export const MOCK_MAZED_TRANSCRIPT = [
  "SPEICHE landing for Imploa jury",
  "Client spoke the job into Percept-1; Loop Desk plans blocks and gates the artefact.",
  "Desk shows BlockStatus roadmap from ClientBrief",
  "Gate answers ok / ok, but / no persist",
  "SPEICHE artefact preview loads or fails gracefully",
].join("\n");

/**
 * Build a ClientBrief without calling Mazed.
 * Empty input → canned Percept-1 demo brief so the Desk button always works.
 */
export function mockBriefFromInput(
  input: MazedTranscriptInput = {},
): ClientBrief {
  const text = (input.text ?? input.transcript ?? "").trim();
  if (!text && !input.brief) {
    return toClientBrief({ text: MOCK_MAZED_TRANSCRIPT });
  }
  return toClientBrief(input);
}
