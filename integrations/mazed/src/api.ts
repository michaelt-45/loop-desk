/**
 * Optional live Mazed / Percept-1 brief call.
 * Docs are thin; response mapping is defensive.
 */

import type { ClientBrief } from "@loop-desk/shared";
import { readMazedEnv } from "./config.ts";
import { toClientBrief, type MazedTranscriptInput } from "./parse.ts";

export type MazedApiResult = {
  brief: ClientBrief;
  mode: "api";
};

function pickBriefFragment(
  data: unknown,
): Partial<ClientBrief> | Record<string, unknown> | undefined {
  if (!data || typeof data !== "object") return undefined;
  const obj = data as Record<string, unknown>;
  if (obj.brief && typeof obj.brief === "object") {
    return obj.brief as Record<string, unknown>;
  }
  if ("title" in obj || "summary" in obj || "acceptance" in obj) {
    return obj;
  }
  return undefined;
}

/**
 * POST transcript to Mazed. Requires MAZED_API_KEY in env.
 * Throws on missing key or non-OK HTTP so callers can fail-graceful.
 */
export async function fetchBriefFromMazedApi(
  input: MazedTranscriptInput,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<MazedApiResult> {
  const { apiKey, apiUrl } = readMazedEnv(env);
  if (!apiKey) {
    throw new Error("MAZED_API_KEY is not set");
  }

  const text = (input.text ?? input.transcript ?? "").trim();
  const res = await fetchImpl(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      model: "percept-1",
      transcript: text,
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Mazed API HTTP ${res.status}${body ? `: ${body.slice(0, 200)}` : ""}`,
    );
  }

  const data: unknown = await res.json().catch(() => null);
  const fragment = pickBriefFragment(data);
  const brief = toClientBrief({
    text,
    transcript: text,
    brief: fragment,
  });

  return { brief, mode: "api" };
}
