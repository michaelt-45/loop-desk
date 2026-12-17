## Hard rules (never break)

1. <rule> — e.g. read-only access to external systems until block <X>.
2. Respect OWNERSHIP.md path owners; contracts in packages/shared before parallel work.
3. No secrets in code, logs, tests, commits. Only `.env` (git-ignored).
4. Ideas outside the current block go to `.planning/backlog/`, not into code.
5. No numbers, prices, legal texts or customer-facing prompts without the human's approval.
6. Orchestrator never writes product code.

## Build loop

> Merge these lines into the repo's existing AGENTS.md; do not add a second contradictory section.

**File map (role → path in this repo):** roadmap `<path>` · state `<path>` · handoff `<path>` · block folder
`<path>/<BLOCK>/` with plan `<name>`, summary `<name>`, review `<name>` · gate `<path>` · human tasks `<path>` ·
backlog `<path>`.

**Orchestrator:** one session; never product code; spawns plan/build/review via separate Agent chats or Task with
pasted prompts; keeps STATE and HANDOFF current.

**Model per task (lightest safe):** fast = mechanical · mid = implement from plan · strong = plan/review/security.

**Commits and push:** builders commit small on `<prefix>/<BLOCK>`; after passed gate merge to `main` and push.
Never `--force`. Every merge needs `<CHECK COMMAND>` green on the merged tree. Evals only if the repo wired them.

**Hackathon:** thin check OK; skip evals unless product needs them; blocks 30–60 min.

**Duo:** Michael / David ownership as in OWNERSHIP.md; shared contracts first.

**Stop only for the human's decisions.** Everything else: decide, list under "Decisions I made".

**Non-blocking gates:** present gate; keep planning next block unless the question changes it or answer is `no`.

## Review gate

See skill `templates/REVIEW.md` and `templates/gate-paste.md`. Answers: "ok" / "ok, but …" / "no: …".

## Definition of done

1. Must-requirements done; acceptance checkable.
2. `<CHECK COMMAND>` green; error paths covered as needed.
3. UI golden path clicked (phone width if UI).
4. STATE + FOUNDER_REVIEW updated.
