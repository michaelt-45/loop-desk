#!/usr/bin/env node
/**
 * One-command demo: SPEICHE landing (:4173) + Desk Gate Workspace (:5174).
 * Exits with a clear message if either port is already in use.
 */
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const SERVICES = [
  {
    name: "client-job (SPEICHE landing)",
    port: Number(process.env.CLIENT_JOB_PORT ?? 4173),
    host: process.env.CLIENT_JOB_HOST ?? "127.0.0.1",
    url: () =>
      `http://${process.env.CLIENT_JOB_HOST ?? "127.0.0.1"}:${process.env.CLIENT_JOB_PORT ?? 4173}/`,
    cwd: join(root, "packages/client-job"),
    command: "npm",
    args: ["start"],
  },
  {
    name: "desk (Gate Workspace)",
    port: 5174,
    host: "127.0.0.1",
    url: () => "http://localhost:5174/",
    cwd: join(root, "apps/desk"),
    command: "npm",
    args: ["run", "dev", "--", "--port", "5174", "--strictPort"],
  },
];

function canBind(port, host) {
  return new Promise((resolve) => {
    const server = createServer();
    server.unref();
    server.once("error", () => {
      // EADDRINUSE or any bind failure → treat as unavailable
      resolve(false);
    });
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, host);
  });
}

async function assertPortsFree() {
  const busy = [];
  for (const svc of SERVICES) {
    const free = await canBind(svc.port, svc.host);
    if (!free) busy.push(svc);
  }
  if (busy.length === 0) return;

  console.error("demo: cannot start — port(s) already in use:\n");
  for (const svc of busy) {
    console.error(`  • ${svc.name}`);
    console.error(`    port ${svc.port} on ${svc.host} is busy`);
    console.error(`    expected URL: ${svc.url()}`);
    console.error(
      `    free it (stop the other process), then re-run: npm run demo\n`,
    );
  }
  process.exit(1);
}

function ensureDeskInstalled() {
  const marker = join(root, "apps/desk/node_modules/vite");
  if (existsSync(marker)) return;
  console.log("demo: installing apps/desk dependencies (first run)…");
  const install = spawn("npm", ["install", "--prefix", "apps/desk"], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  });
  return new Promise((resolve, reject) => {
    install.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`npm install --prefix apps/desk failed (exit ${code})`));
    });
    install.on("error", reject);
  });
}

const children = [];

function shutdown(signal) {
  for (const child of children) {
    if (!child.killed) child.kill(signal);
  }
}

function startService(svc) {
  const child = spawn(svc.command, svc.args, {
    cwd: svc.cwd,
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  });
  children.push(child);
  child.on("exit", (code, signal) => {
    if (signal) return;
    if (code !== 0 && code !== null) {
      console.error(`\ndemo: ${svc.name} exited with code ${code}`);
      shutdown("SIGTERM");
      process.exit(code);
    }
  });
  child.on("error", (err) => {
    console.error(`demo: failed to start ${svc.name}: ${err.message}`);
    shutdown("SIGTERM");
    process.exit(1);
  });
}

function syncBundledArtefact() {
  console.log("demo: syncing bundled SPEICHE → apps/desk/public/artefact/…");
  const sync = spawnSync("node", [join(root, "scripts/sync-artefact.mjs")], {
    cwd: root,
    stdio: "inherit",
    env: process.env,
  });
  if (sync.status !== 0) {
    throw new Error("artefact sync failed — cannot start demo without fallback copy");
  }
}

async function main() {
  await assertPortsFree();
  await ensureDeskInstalled();
  syncBundledArtefact();

  console.log("demo: starting SPEICHE (:4173) + Desk (:5174)");
  console.log(`  landing  → ${SERVICES[0].url()}`);
  console.log(`  desk     → ${SERVICES[1].url()}`);
  console.log("  fallback → http://localhost:5174/artefact/index.html");
  console.log("  Ctrl+C to stop both\n");

  for (const svc of SERVICES) startService(svc);

  const stop = (signal) => {
    shutdown(signal);
    process.exit(0);
  };
  process.on("SIGINT", () => stop("SIGINT"));
  process.on("SIGTERM", () => stop("SIGTERM"));
}

main().catch((err) => {
  console.error(`demo: ${err.message}`);
  process.exit(1);
});
