# Local repo standards

<!-- Copy to ~/.claude/aizack/principles/repo-standard.md. Extends aizack:repo-standard-first; wins on conflict. -->

- e.g. Rate limits: extend `ratelimit.<feature>.{rate,burst,periodseconds}`; never a new config block.
- e.g. Allowlisting: use the central allowlist middleware.
