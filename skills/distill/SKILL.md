---
name: distill
description: Use when the user asks to distill, learn from, or update their principles / work style from recent sessions or code reviews (e.g. once per sprint). Proposes changes; never applies them without approval.
---

# Distill

Find rules the user keeps stating, in their sessions and their code reviews, that aren't written down yet, and **propose** where to record them.

## 1. Collect

**Transcripts.** Corrections and stated rules since the last run:
```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/distill/extract.js"            # since last run (default 30 days)
node "${CLAUDE_PLUGIN_ROOT}/skills/distill/extract.js" --days 14  # explicit window
node "${CLAUDE_PLUGIN_ROOT}/skills/distill/extract.js" --all      # every prompt, not only corrections
```

**Code reviews**, only if the work style has a `## Review sources` section. Fetch the user's own review comments on other people's PRs, using **read-only** API calls. Never comment, approve, or write anything. Examples:
- GitHub: `gh api "search/issues?q=reviewed-by:<user>+type:pr+updated:>=<date>"`, then the review comments of each PR
- Bitbucket: `curl -sn https://api.bitbucket.org/2.0/repositories/<ws>/<repo>/pullrequests?q=...`, then `/comments`, keeping only comments where `user.uuid` is the user's

For large pulls, delegate to a subagent tagged `[read] distill: collect review comments` and keep only its summary.

## 2. Compare against what's already written

Read these before proposing anything:
- `~/.claude/aizack/work-style.md`
- `~/.claude/aizack/principles/*.md`
- the aizack principle skills (`go-backend-principles`, `logging-policy`, `repo-standard-first`)
- the project memory, if one exists

Only propose what is **new**, **contradicts** an existing rule, or is **duplicated** across places and should be merged.

## 3. Propose

Number every proposal:
```
1. [add] principles/go-backend.md: "Set a context timeout on every outbound HTTP call"
   evidence: 3× (billing#250 handler.go, orders#710, transcript 2026-12-20 users-svc)
2. [change] work-style.md › PR: target branch for repo X is staging, not master
   evidence: 2× corrections (2026-12-18, 2026-12-22)
3. [merge] the same rule exists in 3 project memories: move it to work-style.md and delete the copies
4. [skip] one-off, seen once: not worth recording
```

- **Evidence threshold:** a rule needs at least 2 occurrences, or one explicit "always/never/remember this" from the user.
- **Wording:** write the rule in the user's terms and give the reason when they stated it.
- **Where rules go:**
  - preferences and process go in `work-style.md`
  - code and review rules go in `principles/<area>.md`
  - repo-specific facts go in project memory
  - anything that would leak company details must never go into the plugin repo itself

## 4. Apply only what the user approves

Ask: "Which numbers should I apply?" Apply exactly those, then show a diff of each changed file. Then record the run:
```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/distill/extract.js" --mark
```
