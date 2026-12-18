# integrations/mazed — Percept-1 backup (Imploa primary)

Package `@loop-desk/mazed`: voice/text brief → `ClientBrief` (`source: "mazed"`) for Loop Desk.

Owner: **David** (see [`OWNERSHIP.md`](../../OWNERSHIP.md)). Primary demo stays **Loop Desk / Imploa**.

## Behaviour

| Env | Result |
|-----|--------|
| `MAZED_API_KEY` unset / empty | **Mock** — parses transcript lines (or a canned Percept-1 demo brief) |
| `MAZED_API_KEY` set | **API** — `POST` transcript to `MAZED_API_URL` with `Authorization: Bearer …` |

Desk button **Import from Mazed** calls `POST /api/mazed/brief` (Vite middleware) so the key never reaches the browser.

## Setup (no secrets in git)

1. Copy [`.env.example`](./.env.example) or the [repo-root `.env.example`](../../.env.example) → `.env`.
2. Optionally set `MAZED_API_KEY` (and `MAZED_API_URL` if your tenant differs).
3. Restart Desk (`npm run desk`) so Vite picks up env.
4. Do **not** paste keys into README, commits, logs, or Desk UI.

## Exports

- `intakeBriefFromMazed(input)` — API if key present, else mock
- `mockBriefFromInput(input)` — always local
- `toClientBrief(input)` — map transcript / JSON → `ClientBrief`
- `hasMazedApiKey()` — env probe (Node only)

## Thin intake shape

Aligns with `@loop-desk/shared` `ClientBrief`:

- `id`, `title`, `summary`, `acceptance[]`
- `source: "mazed"`

Transcript convention (same as Desk paste): line 1 = title, line 2 = summary, rest = acceptance.

## Pivot line (≈10s)

> Client speaks the brief into Percept-1 → structured `ClientBrief` lands in Loop Desk → same gate verbs → SPEICHE artefact.

## Do not

- Commit credentials or `.env`
- Ship a custom Mazed auth UI
- Put `MAZED_API_KEY` in Vite `define` / browser bundles
