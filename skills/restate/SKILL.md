---
name: restate
description: Use at the start of any non-trivial request (code change, investigation, multi-step task) to restate the user's intent in your own words before acting. Produces the "done when" list that verify and intent-audit check against.
---

# Restate

Before acting, put the request in your own words so that misunderstandings surface now, not after the work is done.

## Output

```
**Goal:** what the user actually wants, the outcome, not just the literal words
**Constraints:** from the message, the work style, memory, and repo conventions
**Out of scope:** what you will deliberately not touch
**Assumptions:**
  - [verified] … (checked in code/logs/docs, with where)
  - [guess] …
**Done when:**
  1. concrete, checkable outcome
  2. …
```

## Rules

- **Read before you guess.** Check the code, logs, or docs first. An assumption you could have verified must not stay a guess.
- **Scale to the task.** A small fix gets 2–4 lines (goal + done-when). A feature gets the full block.
- **Ask only when it matters.** If a guess would change *what* gets built, ask **one** focused question (multiple choice if possible). Otherwise state the guess and continue.
- **Follow the work style.** If it says "list/plan first and wait", stop after the restatement and wait for a go.
- **Done-when items must be checkable,** e.g. "`go test ./pkg/x/...` passes", "no token appears in request logs", "endpoint returns 403 for an unknown client". Never "works correctly" or "is clean".
- **Keep it for later.** When a plan is written, copy this block verbatim into the plan's `## Intent` section. For small tasks, it stays in the conversation, and `aizack:verify` checks against it.
