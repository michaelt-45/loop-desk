/**
 * Mazed env config — read only from process.env (Node / Vite middleware).
 * Never hardcode keys. Browser code must not import this for real secrets.
 */

export const DEFAULT_MAZED_API_URL =
  "https://api.mazed.ai/v1/briefs/from-transcript";

export type MazedEnv = {
  apiKey: string | undefined;
  apiUrl: string;
};

export function readMazedEnv(
  env: NodeJS.ProcessEnv = process.env,
): MazedEnv {
  const apiKey = env.MAZED_API_KEY?.trim() || undefined;
  const apiUrl =
    env.MAZED_API_URL?.trim() || DEFAULT_MAZED_API_URL;
  return { apiKey, apiUrl };
}

export function hasMazedApiKey(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return Boolean(readMazedEnv(env).apiKey);
}
