import { getJobStatus } from "@loop-desk/client-job";
import type { ArtefactUrl, JobStatus } from "@loop-desk/shared";

const PROBE_TIMEOUT_MS = 2500;

/**
 * Bundled SPEICHE copy under apps/desk/public/artefact/ (synced from client-job).
 * Same-origin path so Desk can iframe it without the :4173 server.
 * Use explicit index.html — Vite SPA fallback would otherwise serve Desk at /artefact/.
 */
export const STATIC_ARTEFACT_URL = "/artefact/index.html" as ArtefactUrl;

/** True when the preview URL is the desk-bundled fallback (not live :4173). */
export function isStaticArtefactFallback(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const path = url.startsWith("http") ? new URL(url).pathname : url;
    return (
      path === "/artefact" ||
      path === "/artefact/" ||
      path.startsWith("/artefact/")
    );
  } catch {
    return url.includes("/artefact");
  }
}

/**
 * Live JobStatus for the artefact preview.
 * Prefers `@loop-desk/client-job` getJobStatus (artefactUrl default http://127.0.0.1:4173/).
 * If the live landing is unreachable, falls back to the bundled SPEICHE under /artefact/.
 */
export async function resolveLiveJobStatus(): Promise<JobStatus> {
  const base = getJobStatus();
  const liveUrl = base.artefactUrl as ArtefactUrl | undefined;

  if (liveUrl && !isStaticArtefactFallback(liveUrl)) {
    try {
      await probeArtefact(liveUrl);
      return {
        ...base,
        state: "ready",
        artefactUrl: liveUrl,
        updatedAt: new Date().toISOString(),
      };
    } catch {
      // Fall through to bundled preview — jury demo stays visible.
    }
  }

  return {
    state: "ready",
    artefactUrl: STATIC_ARTEFACT_URL,
    error: liveUrl
      ? `Live landing offline (${liveUrl}) — showing bundled SPEICHE fallback.`
      : "No live artefact URL — showing bundled SPEICHE fallback.",
    updatedAt: new Date().toISOString(),
  };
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
