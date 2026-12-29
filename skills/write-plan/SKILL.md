---
name: write-plan
description: Use after a design/spec is approved (or for a clear multi-step task) to write a task-by-task implementation plan before touching code.
---

# Write Plan

Write an implementation plan a skilled engineer with no context on this codebase could execute. Adapted from superpowers `writing-plans` (MIT, see NOTICE).

**Save to:** `docs/aizack/plans/YYYY-MM-DD-<feature>.md`. The user's work style may override the location, and it decides whether plans are committed. If it doesn't say, don't commit them.

## Before tasks: file map

List each file to create or modify and what it is responsible for. Follow the repo's existing layout and patterns. Split by responsibility. Files that change together live together.

## Plan header (required)

```markdown
# [Feature] Implementation Plan

> Execute with aizack:execute-plan (task by task, with reviewers).

## Intent
[Paste the aizack:restate output verbatim: goal, constraints, out of scope, assumptions, done when]

**Approach:** [2-3 sentences]
**Spec:** [path, if any]
---
```

The `## Intent` section is mandatory. `challenge`, `verify` and `intent-audit` all check against it.

## Task format

````markdown
### Task N: [name]

**Files:**
- Modify: `path/to/file.go:120-145`
- Create: `path/to/new.go`
- Test: `path/to/new_test.go`

- [ ] Step 1: Write the test (show the code)
- [ ] Step 2: Run it, expect FAIL: `go test ./path/... -run TestX`
- [ ] Step 3: Implement (show the code)
- [ ] Step 4: Run it, expect PASS
- [ ] Step 5: Commit, if the work style allows the implementer to commit: `git commit -m "<type>: <summary>"`
````

Use the repo's own test framework and commands. Steps are 2–5 minute actions.

## No placeholders

These are plan failures:
- "TBD", "TODO", "add error handling", "handle edge cases" with nothing concrete
- "similar to Task N" (repeat the code instead; tasks may be read out of order)
- a code step without the code
- references to types or functions that no task defines

## Self-review

1. **Intent coverage:** every done-when item maps to a task. Add any missing task.
2. **Placeholder scan** against the list above.
3. **Consistency:** names and signatures match across tasks.

## Handoff

1. **Dispatch the `aizack:challenge` agent** with the plan path. Show its objections to the user. The user decides whether to change the plan or accept each risk.
2. **Then offer execution:** "Plan saved to `<path>`. Execute with aizack:execute-plan?"
