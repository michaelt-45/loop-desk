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

/** Redirect /artefact/ → index.html so Vite SPA fallback does not serve Desk. */
function artefactIndexRedirect(): Plugin {
  return {
    name: "artefact-index-redirect",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (url === "/artefact" || url === "/artefact/") {
          res.statusCode = 302;
          res.setHeader("Location", "/artefact/index.html");
          res.end();
          return;
        }
        next();
      });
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
  plugins: [react(), artefactIndexRedirect(), mazedBriefApiPlugin()],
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
