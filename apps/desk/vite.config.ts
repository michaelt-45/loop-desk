import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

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

export default defineConfig({
  plugins: [react(), artefactIndexRedirect()],
  resolve: {
    alias: {
      "@loop-desk/shared": path.resolve(rootDir, "../../packages/shared/index.ts"),
      "@loop-desk/client-job": path.resolve(rootDir, "../../packages/client-job/index.ts"),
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
