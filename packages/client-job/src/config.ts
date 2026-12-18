import type { ArtefactUrl } from "@loop-desk/shared";

/** Default static port — keep free of starter Vite (5173). */
export const ARTEFACT_PORT = Number(process.env.CLIENT_JOB_PORT ?? 4173);

/**
 * Convention for desk iframes:
 * - Preferred: `http://127.0.0.1:<port>/` from `npm run serve` in this package
 * - Override: set `CLIENT_JOB_ARTEFACT_URL` (any absolute URL desk can load)
 * - Local path (non-iframe): `packages/client-job/public/index.html`
 */
export const artefactUrl: ArtefactUrl =
  process.env.CLIENT_JOB_ARTEFACT_URL ??
  `http://127.0.0.1:${ARTEFACT_PORT}/`;

/** Repo-relative path to the static landing entry. */
export const artefactLocalPath = "packages/client-job/public/index.html";
