---
name: verify
description: Use before claiming anything is done, fixed, passing, deployed, or updated — in code, in tickets, or in an investigation. No claim without fresh evidence.
---

# Verify

No completion claim without evidence produced **now**, in this session.

## Steps

1. **Find the done-when list**: from `aizack:restate`, from the plan's `## Intent`, or derived from the user's request if neither exists.
2. **Prove each item** by running the command or check and showing the real output (trimmed to the relevant lines):
   - Code: build, vet, and tests for the touched packages. Run the actual commands, not "should pass".
   - Behaviour: run it, curl it, or query it.
   - Remote changes (tickets, PRs, configs): re-read the remote state after writing. Don't trust the write response alone; automations can overwrite fields.
   - Investigations: every root-cause claim cites its source (log line, query, trace ID, file:line). "Same as yesterday" needs evidence from both days.
3. **Report** as a table:

```
| # | Done when | Evidence | Status |
|---|-----------|----------|--------|
| 1 | go test ./pkg/x/... passes | `ok pkg/x 0.41s` | ✅ |
| 2 | no token in request logs | grep of handler log: 0 matches | ✅ |
| 3 | staging behaves the same | not checked, no access | ⚠️ unverified |
```

## Rules

- **Unverified is a valid status.** Say so plainly. Never round "probably" up to ✅.
- **Failures are reported as failures,** with the output. Don't silently retry until green and hide the earlier failures.
- **No fresh output, no claim:** "Done", "Fixed", "All tests pass" and "Should work now" are not allowed without output from this session behind them.
