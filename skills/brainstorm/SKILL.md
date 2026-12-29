---
name: brainstorm
description: Use before building a feature, refactor, or behaviour change that touches more than a couple of files or has more than one reasonable design. Turns a request into an approved design/spec. Skip for small, obvious changes.
---

# Brainstorm

Turn a request into an approved design through short, focused dialogue. Adapted from superpowers `brainstorming` (MIT, see NOTICE).

**No code, scaffolding, or implementation until the user has approved a design.**

## Steps

1. **Restate first.** If `aizack:restate` hasn't run for this request yet, run it now. Its output (goal, constraints, out of scope, assumptions, done-when) is the anchor for everything below.
2. **Explore context.** Read the relevant code, recent commits, and existing patterns. Load `aizack:repo-standard-first`: find the existing mechanism before designing a new one.
3. **Check scope.** If the request is really several independent pieces, say so and propose an order. Brainstorm only the first piece.
4. **Ask clarifying questions.** One per message, multiple choice where possible. Ask only what the code and the restatement can't answer.
5. **Propose 2–3 approaches** with trade-offs. Lead with your recommendation and why. One of them should be the smallest change that could work.
6. **Present the design.** Scale each section to its complexity: architecture, components, data flow, error handling, testing. Confirm with the user as you go.
7. **Write the spec** to `docs/aizack/specs/YYYY-MM-DD-<topic>.md` (the user's work style may override the location). Put the restatement verbatim at the top under `## Intent`. Commit the spec only if the work style says specs are committed. Otherwise leave it uncommitted.
8. **Self-review the spec:**
   - no TBD or TODO left
   - no contradictions
   - each requirement has only one reading
   - scope fits one plan

   Fix issues inline.
9. **The user reviews the spec.** Wait for approval and apply any changes.
10. **Hand off** to `aizack:write-plan`. That is the only next step.

## Design rules

- **Small units:** each one has one purpose and a clear interface, and can be tested on its own.
- **Follow existing patterns** in an existing codebase. Improve code you touch only where the change needs it; no unrelated refactors.
- **YAGNI:** every component must trace back to the intent. If it doesn't, cut it.

## Optional: spec reviewer

For larger specs, dispatch a fresh reviewer with `spec-reviewer-prompt.md` before showing the spec to the user.
