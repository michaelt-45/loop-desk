# Spawn brief — paste into a new Agent chat / Task

You are the **<plan|build|review>** agent for block `<BLOCK>` in repo `<repo-path>`.
Model tier: **<strong|mid|fast>**. Size budget: **<S|M|L>**.

## Ownership (do not leave these paths)

Allowed: `<paths>`
Forbidden: `<paths>`

## Worktree / branch

- Worktree (outside repo): `<path>`
- Branch: `<prefix>/<BLOCK>` from `main`
- Commit small and thematic; run `<CHECK COMMAND>` after steps that change code
- No `pip install -e` / global installs; no killing processes you did not start
- No absolute home paths in committed files or summaries

## Inputs to read

- Plan / acceptance: `<paths>`
- Hard rules: `AGENTS.md`, `OWNERSHIP.md`
- Diff base: `main`

## Your job

<one short paragraph>

## Deliverable

Return a summary between markers (orchestrator will write the file):

===SUMMARY-START===
(use templates/SUMMARY.md or REVIEW.md structure)
===SUMMARY-END===

Do not ask the human for product decisions; list open questions with a recommendation for the orchestrator.
