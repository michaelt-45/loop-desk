#!/usr/bin/env node
/**
 * Thin hackathon gate: structure + no secrets smoke.
 * Expand later (typecheck/lint/tests) once packages exist.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const required = [
  "README.md",
  "OWNERSHIP.md",
  "AGENTS.md",
  "CLAUDE.md",
  ".planning/ROADMAP.md",
  ".planning/STATE.md",
  ".planning/loop/HANDOFF.md",
  "apps/desk",
  "packages/shared",
  "packages/shared/package.json",
  "packages/shared/index.ts",
  "packages/shared/types.ts",
  "packages/client-job",
  "packages/starter/README.md",
  "integrations/mazed",
];

/** Contract names that must appear in packages/shared exports. */
const sharedContractExports = [
  "ClientBrief",
  "BlockStatus",
  "GateAnswer",
  "JobStatus",
  "ArtefactUrl",
];

const secretPatterns = [
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /AKIA[0-9A-Z]{16}/,
  /xox[baprs]-[0-9A-Za-z-]{10,}/,
];

let failed = false;

for (const path of required) {
  const full = join(root, path);
  if (!existsSync(full)) {
    console.error(`FAIL missing: ${path}`);
    failed = true;
  } else {
    console.log(`ok  ${path}`);
  }
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === ".agents" || name === ".cursor") continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (/\.(md|js|mjs|ts|tsx|json|yml|yaml|env|sh|py)$/i.test(name)) out.push(full);
  }
  return out;
}

for (const file of walk(root)) {
  const text = readFileSync(file, "utf8");
  for (const re of secretPatterns) {
    if (re.test(text)) {
      console.error(`FAIL secret-like pattern in ${relative(root, file)}`);
      failed = true;
    }
  }
}

const sharedIndex = join(root, "packages/shared/index.ts");
const sharedTypes = join(root, "packages/shared/types.ts");
if (existsSync(sharedIndex) && existsSync(sharedTypes)) {
  const sharedText = `${readFileSync(sharedIndex, "utf8")}\n${readFileSync(sharedTypes, "utf8")}`;
  for (const name of sharedContractExports) {
    if (!sharedText.includes(name)) {
      console.error(`FAIL packages/shared missing export/type: ${name}`);
      failed = true;
    } else {
      console.log(`ok  shared contract ${name}`);
    }
  }
}

if (failed) {
  console.error("\ncheck failed");
  process.exit(1);
}
console.log("\ncheck passed");
