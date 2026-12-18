#!/usr/bin/env node
/**
 * Sync SPEICHE landing from packages/client-job/public → apps/desk/public/artefact/
 * so Desk can iframe a bundled preview when the live client-job server (:4173) is down.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const source = join(root, "packages/client-job/public");
const target = join(root, "apps/desk/public/artefact");

const required = ["index.html", "styles.css", "main.js"];

if (!existsSync(source)) {
  console.error(`FAIL sync-artefact: missing source ${source}`);
  process.exit(1);
}

for (const name of required) {
  if (!existsSync(join(source, name))) {
    console.error(`FAIL sync-artefact: missing ${name} in client-job/public`);
    process.exit(1);
  }
}

mkdirSync(join(root, "apps/desk/public"), { recursive: true });
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

for (const name of readdirSync(source)) {
  if (name.startsWith(".")) continue;
  cpSync(join(source, name), join(target, name), { recursive: true });
}

writeFileSync(
  join(target, ".synced-from"),
  "packages/client-job/public\n",
  "utf8",
);

console.log(`ok  synced ${required.length}+ files → apps/desk/public/artefact/`);
