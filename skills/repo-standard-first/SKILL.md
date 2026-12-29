---
name: repo-standard-first
description: Use before adding any new file, config key, dependency, middleware, mechanism, edge-case handler, or abstraction — and when reviewing changes that add them. Enforces "find the existing pattern" and "justify or delete".
---

# Repo Standard First

**Local rules first.** If `~/.claude/aizack/principles/repo-standard.md` exists, read it. It lists known repo patterns (e.g. a config shape, the central allowlist, routing rules) and wins on conflict.

## 1. Find the existing pattern first
Before creating anything, search the repo for how it's already done:
- **Config:** is there an existing section or shape for this kind of setting (rate limits, allowlists, timeouts, feature flags)? Extend it; don't add a parallel one.
- **Middleware or shared libraries:** is there a central one (auth, allowlist, rate limit, error mapping)? Use it.
- **Helpers:** grep before writing a new util.
- **Conventions:** file layout, naming, test style, error mapping. Copy the nearest equivalent.

If you deviate from the repo standard, state why in the plan or PR. "Cleaner" isn't a reason.

## 2. Justify or delete
For every addition, answer:
1. **Why is this needed?** Name the requirement it serves.
2. **What happens if we remove it?** If nothing breaks and no requirement fails, remove it.
3. **Does it already happen elsewhere?** (A retry already exists, a job re-runs daily, the caller already validates.)

This applies to: new dependencies and SDKs (e.g. an APM or metrics library added "just in case"), new files, edge-case handlers, extra configuration, extra PRs, extra network hops, and docs nobody asked for.

## 3. Exposure is strict by default
- **Gateway and routing:** expose exact paths only. No prefix or strip-path routes that open everything under them.
- **Allowlists:** add the specific entry; never use wildcards for convenience.
- **Defaults:** off or closed unless explicitly enabled.

## Output when reviewing
`file:line — "why do we need X? what if we remove it?" — existing alternative: <path or pattern>`
