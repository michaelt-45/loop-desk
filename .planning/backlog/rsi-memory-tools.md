# Backlog — RSI memory, tools, multi-job

Scope ideas outside the current hackathon demo. Do not pull into code until a block owns them.

## RSI (recursive self-improvement)

**Demo now:** STM/LTM preferences + past problems in Desk (`localStorage`), recalled in the agent console.

**Next:**
- Real skill/prompt rewrite from LTM (not only log lines)
- Cross-job memory per org (not only browser)
- Eval loop: measure whether preferences reduce `no` / `ok_but` rate
- Optional trained adapter later — do **not** claim live LSTM training in the pitch

## Company jobs (beyond websites)

- Job types: website, product feature, internal process, ops runbook
- Early prototype gate (mock UI / process map) before full build
- “Needs you” routing to the right stakeholder role

## Tools + files + RAG

- Connectors: Slack, Notion, GitHub, CRM, ticketing
- Auto-pick skills from brief + connected tools
- File ingest → RAG index for LTM problem/preference grounding
- Secrets only in `.env` / vault — never in repo

## Demo caution

Pitch the **pattern** (gates + memory + artefact). Do not pitch unfinished RAG/connectors as shipped.
