---
name: logging-pii-policy
description: Use when adding or reviewing logs, request/response logging, error messages, HTTP client debug output, or anything that may print tokens, credentials, or personal data.
---

# Logging & PII Policy

**Local rules first.** If `~/.claude/aizack/principles/logging-pii.md` exists, read it. It may define which identifiers are allowed raw and which fields are banned, and it wins on conflict.

## Rules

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
7. **Log levels:**
   - **error:** something broke and needs action
   - **warn:** an expected rejection (auth failure, validation, rate limit), especially on non-user or internal endpoints
   - **info:** state changes
   - don't log at error level what's normal traffic
8. **Make logs useful:** include the cause (`err`) and the operation, with structured fields. The message must describe what actually happened.

## Review checklist
- Any new log line includes a struct, a header map, or a raw body? Check the fields.
- Any HTTP client with debug or verbose mode turned on?
- Any token or ID taken from a request and logged "for debugging"?
- Is the error-vs-warn level appropriate?
