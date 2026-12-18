import { getJobStatus } from "@loop-desk/client-job";
import type { ArtefactUrl, JobStatus } from "@loop-desk/shared";

const PROBE_TIMEOUT_MS = 2500;

/**
 * Live JobStatus for the artefact preview.
 * Uses `@loop-desk/client-job` getJobStatus (artefactUrl default http://127.0.0.1:4173/),
 * then probes reachability so Desk fails graceful when the landing is down.
 */
export async function resolveLiveJobStatus(): Promise<JobStatus> {
  const base = getJobStatus();
  const url = base.artefactUrl as ArtefactUrl | undefined;

  if (!url) {
    return {
      state: "offline",
      error: "No artefact URL from the client job yet.",
      updatedAt: new Date().toISOString(),
    };
  }

  try {
    await probeArtefact(url);
    return {
      ...base,
      state: "ready",
      artefactUrl: url,
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      state: "offline",
      artefactUrl: url,
      error:
        err instanceof Error
          ? err.message
          : "SPEICHE landing unreachable — start packages/client-job (npm start).",
      updatedAt: new Date().toISOString(),
    };
  }
}

/** Reachability probe (no-cors so cross-port local serve needs no CORS). */
async function probeArtefact(url: ArtefactUrl): Promise<void> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), PROBE_TIMEOUT_MS);
  try {
    await fetch(url, {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      signal: ctrl.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        `Timeout (${PROBE_TIMEOUT_MS}ms) — landing at ${url} did not respond.`,
      );
    }
    throw new Error(
      `SPEICHE landing offline (${url}). Start: cd packages/client-job && npm start`,
    );
  } finally {
    clearTimeout(timer);
  }
}
