/**
 * Voice/text brief → ClientBrief.
 * Uses Mazed API when MAZED_API_KEY is set; otherwise mock.
 */

import type { ClientBrief } from "@loop-desk/shared";
import { fetchBriefFromMazedApi } from "./api.ts";
import { hasMazedApiKey } from "./config.ts";
import { mockBriefFromInput } from "./mock.ts";
import type { MazedTranscriptInput } from "./parse.ts";

export type MazedIntakeMode = "api" | "mock";

export type MazedIntakeResult = {
  brief: ClientBrief;
  mode: MazedIntakeMode;
};

/**
 * Produce a ClientBrief for Desk.
 * - `MAZED_API_KEY` present → live API (errors propagate)
 * - otherwise → local mock (always succeeds)
 */
export async function intakeBriefFromMazed(
  input: MazedTranscriptInput = {},
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<MazedIntakeResult> {
  if (hasMazedApiKey(env)) {
    const { brief } = await fetchBriefFromMazedApi(input, env, fetchImpl);
    return { brief, mode: "api" };
  }
  return { brief: mockBriefFromInput(input), mode: "mock" };
}
