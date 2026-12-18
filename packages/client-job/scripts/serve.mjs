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
  const file = safePath(req.url ?? "/");
  if (!file || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  // Desk (5174) may probe artefactUrl; allow CORS + framing from another local port.
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, HEAD, OPTIONS",
      "access-control-allow-headers": "*",
      "access-control-max-age": "86400",
    });
    res.end();
    return;
  }

  const body = readFileSync(file);
  // No X-Frame-Options — desk iframes artefactUrl from another local port.
  res.writeHead(200, {
    "content-type": types[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-cache",
    "content-security-policy": "frame-ancestors *",
    "access-control-allow-origin": "*",
  });
  res.end(body);
});

const url = `http://${host}:${port}/`;

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(`@loop-desk/client-job is already listening at ${url}`);
    console.error("Leave that process running. Desk iframes this URL.");
    process.exit(1);
  }
  console.error(err);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`@loop-desk/client-job serving ${root}`);
  console.log(`artefactUrl ${url}`);
});
