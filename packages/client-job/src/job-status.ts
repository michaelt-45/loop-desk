import type { JobStatus } from "@loop-desk/shared";
import { artefactUrl } from "./config.ts";

/** Ready job pointing at the Speiche landing (desk can iframe artefactUrl). */
export function getJobStatus(): JobStatus {
  return {
    state: "ready",
    artefactUrl,
    updatedAt: new Date().toISOString(),
  };
}
