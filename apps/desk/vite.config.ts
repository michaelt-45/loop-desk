import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { handleMazedBriefApi } from "./src/mazed-middleware";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(rootDir, "../..");

/** Browser-safe env for @loop-desk/client-job config (Node uses process.env). */
const artefactUrlOverride = process.env.CLIENT_JOB_ARTEFACT_URL;
const artefactPort = process.env.CLIENT_JOB_PORT ?? "4173";

const artefactDir = path.resolve(rootDir, "public/artefact");

const ARTEFACT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

/**
 * Serve the bundled SPEICHE copy from public/artefact/ ourselves: Vite's HTML
 * fallback would otherwise answer /artefact/index.html with the Desk page.
 */
function artefactStatic(): Plugin {
  const handler = (
    req: { url?: string },
    res: import("node:http").ServerResponse,
    next: () => void,
  ) => {
    const url = decodeURIComponent(req.url?.split("?")[0] ?? "");
    if (url !== "/artefact" && !url.startsWith("/artefact/")) {
      next();
      return;
    }
    let rel = url.slice("/artefact".length) || "/";
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.resolve(artefactDir, `.${rel}`);
    if (!file.startsWith(artefactDir + path.sep) || !fs.existsSync(file)) {
      next();
      return;
    }
    res.statusCode = 200;
    res.setHeader(
      "Content-Type",
      ARTEFACT_TYPES[path.extname(file)] ?? "application/octet-stream",
    );
    res.setHeader("Cache-Control", "no-store");
    fs.createReadStream(file).pipe(res);
  };
  return {
    name: "artefact-static",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

function mazedBriefApiPlugin(): Plugin {
  return {
    name: "mazed-brief-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/api/mazed/brief") {
          next();
          return;
        }
        void handleMazedBriefApi(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), artefactStatic(), mazedBriefApiPlugin()],
  /** Load repo-root `.env` so MAZED_API_KEY is available to middleware only. */
  envDir: repoRoot,
  resolve: {
    alias: {
      "@loop-desk/shared": path.resolve(rootDir, "../../packages/shared/index.ts"),
      "@loop-desk/client-job": path.resolve(
        rootDir,
        "../../packages/client-job/index.ts",
      ),
      "@loop-desk/mazed": path.resolve(
        rootDir,
        "../../integrations/mazed/index.ts",
      ),
    },
  },
  define: {
    "process.env.CLIENT_JOB_PORT": JSON.stringify(artefactPort),
    "process.env.CLIENT_JOB_ARTEFACT_URL": artefactUrlOverride
      ? JSON.stringify(artefactUrlOverride)
      : "undefined",
  },
  server: {
    port: 5174,
    strictPort: true,
    host: true,
  },
});
