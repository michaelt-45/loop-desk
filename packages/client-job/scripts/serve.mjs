#!/usr/bin/env node
/**
 * Static server for the Speiche landing.
 * artefactUrl default: http://127.0.0.1:4173/
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "public");
const port = Number(process.env.CLIENT_JOB_PORT ?? 4173);
const host = process.env.CLIENT_JOB_HOST ?? "127.0.0.1";
/** Browser-facing URL. Bind host 0.0.0.0 still publishes 127.0.0.1 unless overridden. */
const artefactUrl =
  process.env.CLIENT_JOB_ARTEFACT_URL ??
  `http://127.0.0.1:${port}/`;

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
};

function jobStatusBody() {
  return JSON.stringify({
    state: "ready",
    artefactUrl,
    updatedAt: new Date().toISOString(),
  });
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
};

function safePath(urlPath) {
  const decoded = decodeURIComponent((urlPath || "/").split("?")[0]);
  const rel = decoded === "/" ? "index.html" : decoded.replace(/^\//, "");
  const full = normalize(join(root, rel));
  if (!full.startsWith(root)) return null;
  return full;
}

const server = createServer((req, res) => {
  const pathname = (req.url ?? "/").split("?")[0];

  if (req.method === "OPTIONS" && (pathname === "/job-status" || pathname === "/job-status.json")) {
    res.writeHead(204, cors);
    res.end();
    return;
  }

  // Desk (other origin) reads JobStatus here. Shape matches @loop-desk/shared.
  if (
    req.method === "GET" &&
    (pathname === "/job-status" || pathname === "/job-status.json")
  ) {
    res.writeHead(200, {
      ...cors,
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-cache",
    });
    res.end(jobStatusBody());
    return;
  }

  const file = safePath(req.url ?? "/");
  if (!file || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8", ...cors });
    res.end("Not found");
    return;
  }
  const body = readFileSync(file);
  // No X-Frame-Options — desk iframes artefactUrl from another local port.
  res.writeHead(200, {
    "content-type": types[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-cache",
    "content-security-policy": "frame-ancestors *",
    ...cors,
  });
  res.end(body);
});

server.listen(port, host, () => {
  console.log(`@loop-desk/client-job serving ${root}`);
  console.log(`artefactUrl ${artefactUrl}`);
  console.log(`job status  http://127.0.0.1:${port}/job-status`);
});
