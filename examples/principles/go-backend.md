# Local Go backend principles

<!-- Copy to ~/.claude/aizack/principles/go-backend.md. Extends aizack:go-backend-principles; wins on conflict.
     Put company/repo-specific conventions here — never in the public plugin. -->

- e.g. Caching for usecase X goes in a decorator package `<name>decorator`.
- e.g. DTOs live in `dto.go`; persistence tags only on entities.
