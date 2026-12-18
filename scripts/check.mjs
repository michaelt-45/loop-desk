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
  "apps/desk/package.json",
  "apps/desk/index.html",
  "apps/desk/src/App.tsx",
  "apps/desk/public/stub-feed.json",
  "apps/desk/public/artefact/index.html",
  "apps/desk/public/artefact/styles.css",
  "apps/desk/public/artefact/main.js",
  "scripts/sync-artefact.mjs",
  "packages/shared",
  "packages/shared/package.json",
  "packages/shared/index.ts",
  "packages/shared/types.ts",
  "packages/shared/plan.ts",
  "packages/client-job",
  "packages/client-job/package.json",
  "packages/client-job/index.ts",
  "packages/client-job/public/index.html",
  "packages/client-job/scripts/serve.mjs",
  "packages/starter/README.md",
  "integrations/mazed",
  "integrations/mazed/package.json",
  "integrations/mazed/index.ts",
  "integrations/mazed/.env.example",
  ".env.example",
];

/** Mazed intake exports that must appear in integrations/mazed. */
const mazedExports = [
  "intakeBriefFromMazed",
  "mockBriefFromInput",
  "toClientBrief",
  "hasMazedApiKey",
];


/** Contract names that must appear in packages/shared exports. */
const sharedContractExports = [
  "ClientBrief",
  "BlockStatus",
  "GateAnswer",
  "JobStatus",
  "ArtefactUrl",
  "planBlocksFromBrief",
  "normalizeClientBrief",
  "TeamMember",
  "ProjectWorkspace",
  "ProjectMembership",
  "splitWorkAcrossTeam",
];

/** Desk must import shared contracts (light coverage). */
const deskSharedImports = [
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

const clientJobIndex = join(root, "packages/client-job/index.ts");
const clientJobStatus = join(root, "packages/client-job/src/job-status.ts");
const clientJobConfig = join(root, "packages/client-job/src/config.ts");
if (
  existsSync(clientJobIndex) &&
  existsSync(clientJobStatus) &&
  existsSync(clientJobConfig)
) {
  const jobText = `${readFileSync(clientJobIndex, "utf8")}\n${readFileSync(clientJobStatus, "utf8")}\n${readFileSync(clientJobConfig, "utf8")}`;
  for (const name of ["getJobStatus", "artefactUrl", "JobStatus"]) {
    if (!jobText.includes(name)) {
      console.error(`FAIL packages/client-job missing ${name}`);
      failed = true;
    } else {
      console.log(`ok  client-job ${name}`);
    }
  }
} else {
  console.error("FAIL packages/client-job missing job status sources");
  failed = true;
}

const mazedIndex = join(root, "integrations/mazed/index.ts");
if (existsSync(mazedIndex)) {
  const mazedText = walk(join(root, "integrations/mazed"))
    .filter((f) => /\.(ts|tsx|md|example)$/.test(f) || f.endsWith(".env.example"))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
  for (const name of mazedExports) {
    if (!mazedText.includes(name)) {
      console.error(`FAIL integrations/mazed missing export: ${name}`);
      failed = true;
    } else {
      console.log(`ok  mazed export ${name}`);
    }
  }
  if (!mazedText.includes("MAZED_API_KEY")) {
    console.error("FAIL integrations/mazed must document MAZED_API_KEY");
    failed = true;
  } else {
    console.log("ok  mazed documents MAZED_API_KEY");
  }
  if (!/"mazed"/.test(mazedText)) {
    console.error("FAIL integrations/mazed must set ClientBrief source mazed");
    failed = true;
  } else {
    console.log("ok  mazed sets ClientBrief source");
  }
} else {
  console.error("FAIL integrations/mazed/index.ts missing");
  failed = true;
}

const rootEnvExample = join(root, ".env.example");
if (existsSync(rootEnvExample)) {
  const envEx = readFileSync(rootEnvExample, "utf8");
  if (!envEx.includes("MAZED_API_KEY")) {
    console.error("FAIL .env.example must document MAZED_API_KEY");
    failed = true;
  } else {
    console.log("ok  .env.example documents MAZED_API_KEY");
  }
}

const deskSrc = join(root, "apps/desk/src");
if (existsSync(deskSrc)) {
  const deskFiles = walk(deskSrc).filter((f) => /\.(ts|tsx)$/.test(f));
  const deskText = deskFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  if (!deskText.includes("@loop-desk/shared")) {
    console.error("FAIL apps/desk must import @loop-desk/shared");
    failed = true;
  } else {
    console.log("ok  desk imports @loop-desk/shared");
  }
  for (const name of deskSharedImports) {
    if (!deskText.includes(name)) {
      console.error(`FAIL apps/desk missing shared type usage: ${name}`);
      failed = true;
    } else {
      console.log(`ok  desk uses ${name}`);
    }
  }
  if (!deskText.includes("@loop-desk/client-job") || !deskText.includes("getJobStatus")) {
    console.error("FAIL apps/desk must wire getJobStatus from @loop-desk/client-job");
    failed = true;
  } else {
    console.log("ok  desk wires getJobStatus from @loop-desk/client-job");
  }
  if (!deskText.includes("resolveLiveJobStatus") && !deskText.includes("artefactUrl")) {
    console.error("FAIL apps/desk missing live job / artefactUrl wiring");
    failed = true;
  } else {
    console.log("ok  desk live job / artefactUrl wiring");
  }
  if (
    !deskText.includes("STATIC_ARTEFACT_URL") ||
    !deskText.includes("/artefact/index.html") ||
    !deskText.includes("isStaticArtefactFallback")
  ) {
    console.error("FAIL apps/desk missing static /artefact/index.html SPEICHE fallback");
    failed = true;
  } else {
    console.log("ok  desk static SPEICHE /artefact/index.html fallback");
  }
  const bundledSpeiche = join(root, "apps/desk/public/artefact/index.html");
  if (existsSync(bundledSpeiche)) {
    const speicheHtml = readFileSync(bundledSpeiche, "utf8");
    if (!speicheHtml.includes("SPEICHE")) {
      console.error("FAIL apps/desk/public/artefact/index.html missing SPEICHE brand");
      failed = true;
    } else {
      console.log("ok  desk bundled SPEICHE artefact HTML");
    }
  }
  if (!deskText.includes("planBlocksFromBrief")) {
    console.error("FAIL apps/desk must call planBlocksFromBrief from @loop-desk/shared");
    failed = true;
  } else {
    console.log("ok  desk plans blocks via planBlocksFromBrief");
  }
  if (!deskText.includes("localStorage") && !deskText.includes("saveGateAnswers")) {
    console.error("FAIL apps/desk must persist gate answers");
    failed = true;
  } else {
    console.log("ok  desk persists gate answers");
  }
  const sharedPlan = join(root, "packages/shared/plan.ts");
  if (!existsSync(sharedPlan)) {
    console.error("FAIL packages/shared/plan.ts missing");
    failed = true;
  } else {
    const planText = readFileSync(sharedPlan, "utf8");
    if (!planText.includes("export function planBlocksFromBrief")) {
      console.error("FAIL planBlocksFromBrief not exported from plan.ts");
      failed = true;
    } else {
      console.log("ok  shared planBlocksFromBrief implementation");
    }
  }
  if (
    !deskText.includes("AgentTimeline") ||
    !deskText.includes("useLoopTimeline") ||
    !deskText.includes('"plan"') ||
    !deskText.includes('"build"') ||
    !deskText.includes('"review"')
  ) {
    console.error("FAIL apps/desk missing Plan/Build/Review AgentTimeline");
    failed = true;
  } else {
    console.log("ok  desk AgentTimeline Plan/Build/Review");
  }
  if (
    !deskText.includes("Import from Mazed") ||
    !deskText.includes("importBriefFromMazed")
  ) {
    console.error("FAIL apps/desk missing Mazed import button/wiring");
    failed = true;
  } else {
    console.log("ok  desk Mazed import wiring");
  }
  if (!deskText.includes("/api/mazed/brief")) {
    console.error("FAIL apps/desk missing /api/mazed/brief intake route usage");
    failed = true;
  } else {
    console.log("ok  desk Mazed API route wiring");
  }
  const stub = join(root, "apps/desk/public/stub-feed.json");
  if (existsSync(stub)) {
    try {
      const feed = JSON.parse(readFileSync(stub, "utf8"));
      if (!Array.isArray(feed.blocks) || !feed.brief || !feed.job) {
        console.error("FAIL stub-feed.json missing brief/blocks/job");
        failed = true;
      } else {
        console.log("ok  desk stub-feed.json shape");
      }
    } catch {
      console.error("FAIL stub-feed.json is not valid JSON");
      failed = true;
    }
  }
}

if (failed) {
  console.error("\ncheck failed");
  process.exit(1);
}
console.log("\ncheck passed");
