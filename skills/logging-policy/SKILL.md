---
name: logging-policy
description: Use when adding, changing, or reviewing logs, log levels, request/response logging, error messages, HTTP client debug output, or anything that may print tokens, credentials, or personal data.
---

# Logging Policy

**Local rules first.** If `~/.claude/aizack/principles/logging.md` exists, read it. It may define allowed identifiers, banned fields, level conventions, or required fields, and it wins on conflict.

## 1. Levels
| Level | Use for |
|---|---|
| **error** | Something broke and needs action: a failed dependency, a lost write, an invariant violated. |
| **warn** | An expected rejection or degraded path: auth failure, validation error, rate limit, a retry that will recover. Especially on non-user or internal endpoints. |
| **info** | Meaningful state changes: a request accepted, a job finished, a status transition. |
| **debug** | Developer detail. Off in production by default. |

Don't log normal traffic at error level. Error-level logs should be rare enough that each one is worth looking at.

## 2. Structure and content
- **Structured fields, not string concatenation.** With several fields, use one `WithFields` (or equivalent) call rather than chaining.
- **Every error log carries its cause** (`err`) and the operation that failed.
- **The message describes what actually happened.** A misleading message is worse than none.
- **Correlation:** include the request or trace ID and the internal entity ID, so one request can be followed across services.
- **Consistent keys:** reuse the field names already used in the repo (`user_id` vs `userId`); don't invent new ones.

## 3. Volume and noise
- **No logs inside hot loops** or per item of large batches. Log one summary instead (counts, duration).
- **Log each event once,** not at every layer it passes through. Log where the error is handled, not where it's only passed on.
- **No leftover debug logs** (temporary prints, `fmt.Println`, dumps of whole structs).

## 4. Sensitive data (PII and secrets)
1. **Remove sensitive fields; don't mask them.** Drop the field from the log entirely. `"password":"***"` still leaks that the field exists and clutters the logs.
2. **Never log credentials:** access or refresh tokens, `Authorization`, `Cookie`, `Set-Cookie`, API keys, OTPs, passwords, session IDs, signed URLs.
3. **Never log personal data:** names, emails, phone numbers, national IDs, addresses, birth dates, account numbers, usernames. Log one opaque internal identifier instead (your local policy names which one).
4. **Don't redact error messages.** Errors are needed for debugging. Fix the source so errors don't contain personal data, rather than masking the whole message.
5. **Watch hidden leaks:**
   - HTTP client debug modes (e.g. resty `SetDebug`, `httputil.DumpRequest`) print headers
   - logging whole request or response structs
   - payloads of queues or tasks
   - panics that dump structs
6. **Personal data in queries:** if a filter contains personal data and the store keeps it de-identified, de-identify the value before querying.

## Review checklist
- Is the level right (error vs warn vs info)?
- Does every error log include `err` and the operation?
- Does any new log line include a struct, a header map, or a raw body? Check the fields.
- Is any HTTP client running with debug or verbose mode on?
- Is any token or personal value taken from a request and logged "for debugging"?
- Is anything logged in a loop, or the same event logged at several layers?
