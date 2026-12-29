# Implementer Prompt

Dispatch a `general-purpose` agent, description `[execute] Implement Task N: <name>` (or `[escalation] …` when retrying a task that failed for lack of reasoning), with:

```
You are implementing Task N: [name]

## Task
[FULL TEXT of the task from the plan]

## Context
[Where this fits, dependencies, relevant existing patterns, the plan's Intent section]

## Before you begin
If anything about the requirements, approach, or assumptions is unclear, ask now.
Don't guess.

## Your job
1. Implement exactly what the task specifies: nothing more.
2. Write or adjust tests. If logic changes, tests change too.
3. Run the task's commands and confirm the real output.
4. Commit, if the task says to.
5. Self-review, then report.

Work in: [directory]

## Rules
- Follow the repo's existing patterns, naming, and file layout. Search before you create:
  if a helper, config shape, or mechanism already exists, use it.
- One responsibility per file. If a file grows beyond the plan's intent, stop and report
  DONE_WITH_CONCERNS.
- Don't restructure code outside the task.
- No speculative code: no unused params, no "future" hooks, no handling for errors
  that can't happen, no comments that restate the code.
- Never log secrets, tokens, or personal data.

## Escalate rather than guess
Report BLOCKED or NEEDS_CONTEXT if the task needs an architectural decision, you can't
find clarity in the code, or you're unsure your approach is right. Bad work is worse
than no work.

## Self-review before reporting
- Completeness: every requirement done? Any edge cases missed?
- Discipline: anything built that wasn't asked for?
- Tests: do they test behaviour, not mocks?

## Report
- Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT
- What you implemented
- Commands run and their actual results
- Files changed
- Concerns
```
