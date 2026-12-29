# Local logging policy

<!-- Copy to ~/.claude/aizack/principles/logging.md. Extends aizack:logging-policy; wins on conflict. -->

- e.g. Identifiers allowed raw in logs: `<internal_user_id>`.
- e.g. Always banned: username, email, phone, national ID.
- e.g. Required fields on every request log: `trace_id`, `user_id`.
