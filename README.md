# Loop Desk

**Imploa / SpaceXSI Hackathon (Wien)** — Shared Workspace, in dem Team + Coding-Agents einen Client-Job in gated Blocks bauen. Menschen tippen nur `ok` / `ok, but …` / `no: …`. Kein Terminal in der Demo-UX.

Team: **Michael** (Orchestrator + Desk) · **David** (Client-Job + Packages).

## Pitch (1 Satz)

Client-Brief rein → Agents planen/bauen/reviewen → Gate im Browser → fertiges Client-Artefakt sichtbar — ohne dass die Jury ein Terminal öffnet.

## Ownership (Kurz)

| Wer | Was |
|-----|-----|
| Michael | `apps/desk`, `.planning/`, Loop-Steuerung, Demo |
| David | `packages/client-job`, `packages/starter`, `integrations/mazed` |
| Beide | `packages/shared` (Contracts zuerst) |

Details: [`OWNERSHIP.md`](./OWNERSHIP.md)

## Schnellstart

```bash
git clone https://origin.cursor.com/git/michael-troissner/tmp-3c6ee5ed0c6bc98e.git
cd tmp-3c6ee5ed0c6bc98e
npm run check
```

Skill liegt im Repo unter `.agents/skills/gated-build-loop/` (Spiegel: `.cursor/skills/gated-build-loop/`). In Cursor: Agent-Chat öffnen und „set up the gated build loop“ / „continue the loop“ sagen — oder den Startprompt aus `.planning/loop/HANDOFF.md` pasten.

Optional (dünn):

- **Demo/Smoke** — `.agents/skills/hackathon-demo-smoke/` (Spiegel: `.cursor/skills/…`) — Jury-Prep, Happy Path, Freeze ab 17:15
- **Prize Pitch** — `.agents/skills/hackathon-prize-pitch/` — Imploa-Satz + Mazed-Backup, ohne Decks

## Starter einhängen

Lokaler Pfad (My Machines / manuell):

`/Users/michaeltroissner/Downloads/Coding`

Inhalt nach `packages/starter/` legen — siehe [`packages/starter/README.md`](./packages/starter/README.md).

## Struktur

```text
apps/desk/              # Michael — Gate/Demo UI
packages/shared/        # Contracts: ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl
packages/client-job/    # David — Speiche landing (@loop-desk/client-job, artefactUrl)
packages/starter/       # Plug: lokaler Hackathon-Starter
integrations/mazed/     # David — Mazed notes (keine Secrets)
.planning/              # Roadmap, State, Gates, Handoff
.agents/skills/…        # gated-build-loop + optional demo/prize skills
```

## Desk + Client-Job (Demo)

Zwei Terminals:

```bash
# 1) Speiche Landing (artefactUrl)
cd packages/client-job && npm start
# → http://127.0.0.1:4173/

# 2) Gate Workspace
npm run desk:install   # einmalig
npm run desk           # → http://localhost:5174
```

Desk lädt `JobStatus` via `getJobStatus()` aus `@loop-desk/client-job` und zeigt die Landing im iframe. Landing aus → Artefakt **offline** (Gates bleiben nutzbar).

Details: [`apps/desk/README.md`](./apps/desk/README.md) · [`packages/client-job/README.md`](./packages/client-job/README.md).

## Check

```bash
npm run check   # dünnes Gate: Struktur + shared contracts + desk smoke
```

## Docs im Project-Store

- `docs/gated-build-loop-cursor.md` — Cursor-Port + Duo
- `docs/hackathon-prep.md` — Prep / Playbook
- `docs/local-worker-setup.md` — My Machines für den Coding-Ordner
