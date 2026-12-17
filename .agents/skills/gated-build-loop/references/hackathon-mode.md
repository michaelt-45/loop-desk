# Hackathon mode (≈6h)

Use when the human says hackathon, demo day, or timebox ≤ one day.

## Defaults

| Knob | Default |
|------|---------|
| Block size | 30–60 min, 4–6 blocks total |
| Check | one command (`npm run check`) — typecheck/lint/smoke later |
| Evals | **off** until product needs a model score |
| Setup questions | ≤5; prefer defaults; skip answered |
| Parallel | only with OWNERSHIP + shared contracts first |
| Demo freeze | last ~45–60 min: happy path + fail-graceful only |

## Roadmap shape (Loop Desk / Imploa example)

1. Thin check + `packages/shared` contracts stub
2. Desk shell: status + gate answer UI (no terminal)
3. Client-job vertical slice (David) behind the contract
4. Wire desk ↔ job (read status / show artefact)
5. Polish demo path + Mazed backup hook (optional)
6. Buffer / backlog only if time

## What to drop

- Full eval harness, baseline rewriting, negative-control machinery
- Multi-hour architecture debates — backlog it
- Broad refactors outside acceptance criteria

## What to keep

- Orchestrator never writes product code
- Review agent before merge
- Non-blocking gates
- STATE + HANDOFF for session clears
