---
name: go-backend-principles
description: Use when writing, planning, or reviewing Go backend code. A review checklist for layering, naming, readability, errors, validation, tests, config, and duplication. Merges the user's local principles file if present.
---

# Go Backend Principles

**Local rules first.** If `~/.claude/aizack/principles/go-backend.md` exists, read it. Its rules extend this list, and win on conflict.

Each rule below is phrased as the question a reviewer would ask.

## 1. Single responsibility and layering
- **Does this belong in this layer?** Cross-cutting concerns (caching, metrics, retries) go in a decorator or wrapper, not inside the usecase.
- **Validation goes in a validator layer** in front of the usecase, not mixed into the usecase implementation.
- **Strategy plus orchestrator:** when behaviour varies by type, product or action, use one orchestrator file plus one file per strategy, not a growing switch.
- **Wiring goes in the DI layer** (wire, providers), not in handlers or usecases.
- **Shared code goes in a shared package** (`pkg/`), not copied into each module.

## 2. Naming
- **Is the name specific?** `FindLatestByUserID` beats `Find`, and `submissionValidator` beats `dataValidator`.
- **Implementation names match the interface** they implement, and follow the repo's convention.
- **Names describe behaviour, not mechanism.** External-facing names (topics, subscriptions, metrics) must be clear to someone reading them in a console.

## 3. Readability
- **Early return** instead of nested `if`/`else`.
- **Extract a private function** for a block that forms one unit of work, e.g. a whole transaction or unit-of-work block.
- **Push filters into the query or repository predicate** instead of loading rows and filtering in code.
- **Pass values inline** instead of adding throwaway variables. Give helpers sensible defaults rather than making every caller pass the same value.
- **Use structured logging with multiple fields** (`WithFields`) instead of chaining single-field calls.

## 4. Errors
- **Is any error or result ignored?** `exists, _ :=` or a `bool` that's never checked: what happens when it's false?
- **Don't force-map errors.** If a 400 can mean several things, don't map all of them to one meaning (e.g. "invalid credentials").
- **Branch on error codes or types, not on message strings.**
- **Log errors with their cause** (`err`), and make sure the log message matches what actually happened.
- **Respect `context` cancellation and timeouts** on outbound calls.

## 5. Validation and edge cases
- **Validate client input:** bounds (no negatives), required fields, formats.
- **Nil checks** on anything that can be nil (lookups, optional relations).
- **"Why only index 0?"** Handle slices with zero or several elements explicitly.
- **Don't trust client-supplied values** for amounts, IDs or ownership. Check access (IDOR).

## 6. Data and DTOs
- **DTOs** live in the package's DTO file. Persistence tags (`bson`, `db`) belong on entities, not DTOs.
- **Avoid usecase→usecase imports** that risk import cycles. Share through interfaces or a lower package.
- **Reuse one DTO** instead of defining the same payload twice.
- **Choose the simplest model:** a field like `expiredAt` beats a separate tracking mechanism; don't use one-to-many when the cardinality is one.
- **Use the options pattern** for constructors when other packages in the repo do.

## 7. Concurrency
- **Should the client wait for this?** Non-blocking side work (cache refresh, notifications) goes in a goroutine or background job, with errors still logged.

## 8. Config and secrets
- **No credentials in the repo.** They go in env or a secret manager.
- **No hardcoded values that change per environment or partner.** Use config.
- **Safe defaults** for feature flags (`false`) in case the env isn't set.

## 9. Tests
- **Logic changed means tests changed.** Each new path gets a test.
- **Test the implementation,** not generated wrappers or decorators.
- **No commented-out tests,** and no unnecessary suite files. Add a missing suite file when the framework needs one.
- **Tests read patterns from config** when the code does (e.g. regexes), instead of hardcoding a copy.

## 10. Duplication and dead code
- **Remove unused code.** Don't comment it out.
- **Large duplication must be consolidated** before merge.

## 11. Compatibility
- **Is it backward compatible** with existing clients, payloads and stored data? If not, what's the migration?

## Using this in a review
Report each finding as `file:line — question or rule — suggested fix`. One point per finding. Prefer asking "why…?" when the intent is unclear, and suggest a concrete fix when it isn't.
