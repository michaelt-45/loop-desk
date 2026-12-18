# Submission demo — Loop Desk (60–90s)

**Repo:** public `michaelt-45/loop-desk`  
**Start:** `npm run demo` → Desk http://127.0.0.1:5174/ · SPEICHE http://127.0.0.1:4173/  
**Submit:** [cursoraustria.com/submit](https://cursoraustria.com/submit) · live preferred

## One sentence

> Loop Desk is the review desk for any company job: humans only answer gates; agents plan, build, and improve from preferences and past problems — no terminal.

**Who buys:** Founders / PMs / ops at SMEs that use coding agents but won’t put every stakeholder in a terminal. See [`docs/BUSINESS.md`](./BUSINESS.md).

## Beats

| Time | Show | Say |
|------|------|-----|
| 0–15s | **Chat**: click the SPEICHE task → brainstorm → 4 questions split by role → answer, prototype appears → **Build it** | “You say what you want; the team answers its part.” |
| 15–25s | 4 checks on the same prototype, each with one owner (Michael, Lena, David, David). Tick the check, **Approve this version** — switch person in Team for each owner | “Every part has an owner. This version is approved, 4 of 4.” |
| 25–35s | Type `@Bot make the headline bigger` → version 2 appears | “Here is the actual change.” |
| 35–45s | Chat: “2 of 4 approvals still hold” — button and confirmation stay valid, headline (Michael) and first screen (Lena) reopen with the reason. Check card shows **Before · V1 / Now · V2** | “A bigger title can push the button down. The confirmation didn’t change.” |
| 45–55s | Click **Lena** in Team → Tasks · My shows exactly one re-check. Click **David** → nothing to re-check. `@David is the button green?` → message only, **Later** parks it | “Lena gets one question. David checks nothing twice.” |
| 55–60s | Progress: “V1 approved · V2 open” / “Still valid since V1” | “Your agent changes the work. Loop Desk shows which approvals still hold, which need another look, and who decides next.” |

Only claim what is built: agents and builds are simulated (the top bar says so); the headline change is a rule-based change to the local prototype; person switching is local, not multi-device. Repeating the `@Bot` command creates no new checks.

Everything else (log, memory, Mazed import, old review board) sits behind **Details** in the top bar.

## Do / don’t

- **Do:** Desk only on screen; English UI; Imploa primary  
- **Don’t:** Terminal, long architecture, “we’ll finish after”, claim live neural LSTM training

## Fail-graceful

If live landing dies → `/artefact/index.html` in Desk. Gates + RSI still work.
