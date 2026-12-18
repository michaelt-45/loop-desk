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
| 0–10s | **Chat** view: click the SPEICHE task (or type one) | “You just say what you want. Like a chat.” |
| 10–25s | Live brainstorming → 4 questions split by role (Michael, David, Lena) | “Everyone answers their part at the same time — like building Lego together.” |
| 25–40s | Answer yours; **Escalate** one → teammates weigh in → pick | “Unsure? Escalate and the team gives its opinion.” |
| 40–55s | HTML prototype → **Change something** (“lighter, bigger headline”) → v2 shows feedback + what changed | “Prototype first. Every change shows what you said and what changed.” |
| 55–70s | **Build it** → parallel branches per role → first check appears in the chat | “Agents build each part on its own branch.” |
| 70–90s | Check card marks the exact part (amber) → **Yes** / **Change something** (fixed first, shown again with your feedback + what changed) → Progress list on the right, **reopen** one part | “You only see what needs you — and exactly which part.” |

Optional beat: on check 1 type `make the button green and the headline "Ride Vienna, every day"` → the button and headline checks are skipped as covered; on the confirmation type `add opening hours, the button should match` → a new check appears and the button comes back.

Everything else (log, memory, Mazed import, old review board) sits behind **Details** in the top bar.

## Do / don’t

- **Do:** Desk only on screen; English UI; Imploa primary  
- **Don’t:** Terminal, long architecture, “we’ll finish after”, claim live neural LSTM training

## Fail-graceful

If live landing dies → `/artefact/index.html` in Desk. Gates + RSI still work.
