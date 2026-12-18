/**
 * @loop-desk/mazed — Percept-1 backup intake → ClientBrief.
 */

export {
  DEFAULT_MAZED_API_URL,
  hasMazedApiKey,
  readMazedEnv,
  type MazedEnv,
} from "./src/config.ts";

export {
  fetchBriefFromMazedApi,
  type MazedApiResult,
} from "./src/api.ts";

export {
  mockBriefFromInput,
  MOCK_MAZED_TRANSCRIPT,
} from "./src/mock.ts";

export {
  fieldsFromTranscript,
  toClientBrief,
  type MazedTranscriptInput,
} from "./src/parse.ts";

export {
  intakeBriefFromMazed,
  type MazedIntakeMode,
  type MazedIntakeResult,
} from "./src/intake.ts";
