---
name: execute-plan
description: Use to execute a written aizack plan (docs/aizack/plans/*.md) task by task, with a fresh implementer per task and independent reviewers after each.
---

# Execute Plan

You are the controller. You dispatch a fresh subagent per task, review after each task, and finish with verification and an intent audit. Adapted from superpowers `subagent-driven-development` (MIT, see NOTICE).

If the main session's context is already large, the `route-plan-execution` hook redirects this skill to the `aizack:plan-executor` agent. Follow that redirect.

**Models are chosen by the aizack model router, not by you.** Start every dispatch's `description` with its role tag (`[read]`, `[execute]`, `[reason]`, `[review]`, `[escalation]`). The router hook sets the model from the user's settings (defaults: execute and read on sonnet; reason, review and escalation on opus). Don't pass `model` yourself.

## Setup

1. Read the plan once and pull out every task's full text plus the `## Intent` section.
2. Create one todo per task.
3. Check the branch. Never implement on `main`/`master` without the user's explicit consent.

## Per task

1. **Implement.** Dispatch a `general-purpose` agent, description `[execute] Implement Task N: <name>`, with `implementer-prompt.md`. Paste the task's full text and the context it needs; don't make the agent read the plan file.
2. **Handle the implementer's status:**
   - **DONE:** go to review.
   - **DONE_WITH_CONCERNS:** read the concerns. If they're about correctness or scope, resolve them first.
   - **NEEDS_CONTEXT:** provide the missing context and dispatch again.
   - **BLOCKED:** add context and dispatch again, or, if it failed for lack of reasoning, dispatch again tagged `[escalation] Implement Task N` (the router gives it the stronger model). Or split the task. If the plan itself is wrong, ask the user.
3. **Spec review.** Dispatch a fresh `general-purpose` agent, description `[review] Spec review Task N`, with `spec-reviewer-prompt.md`. It checks that exactly the task was built: nothing missing, nothing extra.
4. **Quality review**, only after the spec review passes. Dispatch both agents in parallel, giving each the task text, the base SHA and the head SHA:
   - `aizack:code-reviewer`: correctness, principles, severity-rated findings
   - `aizack:slop-check`: AI slop only
5. **Fix loop.** For any finding rated Critical, High or Important, send the fixes back to the implementer and re-run the review that raised them. Repeat until clean.
6. **Mark the task done** and move on. Never start the next task while issues are open, and never run two implementers in parallel.

## After all tasks

1. **Final review.** Dispatch `aizack:code-reviewer` on the whole branch diff.
2. **Verify.** Run `aizack:verify` against the plan's `## Intent` → done-when list. Use real command output.
3. **Intent audit.** Dispatch `aizack:intent-audit` with the `## Intent` section and the full diff.
4. **Report** to the user:
   - tasks done and their commits
   - verify results
   - intent-audit verdict
   - open issues

   Then ask what's next (push / PR), following the work style. Don't push or open a PR without the user's go-ahead.

## Never

- Skip a review or accept "close enough"
- Fix code yourself instead of the implementer (it pollutes your context)
- Ignore an implementer's question
- Push, merge, or touch remote systems unless the user asked to
