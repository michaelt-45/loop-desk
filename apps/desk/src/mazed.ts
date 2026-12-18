/**
 * Desk → Mazed intake. Prefers Vite middleware (keeps MAZED_API_KEY server-side);
 * falls back to local mock so preview / static builds still work.
 */

import type { ClientBrief } from "@loop-desk/shared";
/** Browser-safe mock only — live API stays in Vite middleware. */
import { mockBriefFromInput } from "../../../integrations/mazed/src/mock.ts";


export type MazedImportResult = {
  brief: ClientBrief;
  mode: "api" | "mock";
};

export async function importBriefFromMazed(
  text: string,
): Promise<MazedImportResult> {
  try {
    const res = await fetch("/api/mazed/brief", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        brief?: ClientBrief;
        mode?: "api" | "mock";
      };
      if (data.brief?.title) {
        return {
          brief: { ...data.brief, source: "mazed" },
          mode: data.mode === "api" ? "api" : "mock",
        };
      }
    }
  } catch {
    // Offline / no middleware — mock below.
  }

  return {
    brief: mockBriefFromInput({ text }),
    mode: "mock",
  };
}
