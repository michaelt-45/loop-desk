// Startet Server (tsx watch) und Vite parallel. Strg+C beendet beide.
import { spawn } from "node:child_process";

const run = (name, args) => {
  const p = spawn("npx", args, { stdio: "inherit" });
  p.on("exit", (code) => {
    if (code) console.error(`${name} beendet (Code ${code})`);
    for (const c of children) c.kill();
    process.exit(code ?? 0);
  });
  return p;
};
const children = [
  run("server", ["tsx", "watch", "server/index.ts"]),
  run("web", ["vite", "--config", "web/vite.config.ts"]),
];
