import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/** Browser-safe env for @loop-desk/client-job config (Node uses process.env). */
const artefactUrlOverride = process.env.CLIENT_JOB_ARTEFACT_URL;
const artefactPort = process.env.CLIENT_JOB_PORT ?? "4173";

export default defineConfig({
  plugins: [react()],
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
