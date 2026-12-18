# integrations/mazed — Percept-1 backup (Imploa primary)

Non-secret setup notes for the **Mazed** prize backup. Owner: **David** (see [`OWNERSHIP.md`](../../OWNERSHIP.md)).

Primary demo stays **Loop Desk / Imploa**. Use Mazed only if the happy path (brief → gate → SPEICHE) is solid **and** onboarding/credits are trivial on-site.

## What this folder is for

- Notes, canvas IDs, tool-hook sketches, intake field maps
- Optional stubs that map a voice brief → `ClientBrief` (`source: "mazed"`)
- **Never** API keys, tokens, `.env`, or session cookies

## Percept-1 (public)

| Item | Value |
|------|--------|
| Product | [Mazed](https://www.mazed.ai/) — multimodal voice/video agents |
| Model / demo surface | **Percept-1** — https://percept.mazed.ai |
| Fit | Voice/video client brief → structured briefing that feeds Loop Desk |

## Local setup (no secrets in git)

1. Create a Mazed account (event Discord / on-site credits if available).
2. Put any API key **only** in a local git-ignored `.env` at repo root or under this folder (never commit). Suggested name: `MAZED_API_KEY`.
3. Do **not** paste keys into README, commits, logs, or Desk UI.
4. Prefer a manual paste of the structured brief into Desk / stub feed for the jury if live wiring is risky.

## Thin intake shape (maps to shared contract)

Align voice output with `@loop-desk/shared` `ClientBrief`:

- `id` — stable brief id
- `title` — short job title
- `summary` — one paragraph
- `acceptance[]` — checkable outcomes
- `source` — `"mazed"` when intake came from Percept-1

Desk already shows brief `source` in the banner. No second Mazed product UI.

## Pivot line (≈10s)

> Client speaks the brief into Percept-1 → structured `ClientBrief` lands in the same Loop Desk → same gate verbs (`ok` / `ok, but` / `no`) → SPEICHE artefact.

## Do not build here (hackathon)

- Custom Mazed auth UI
- Production deploy of Mazed agents
- Committing credentials or redistributed event keys
