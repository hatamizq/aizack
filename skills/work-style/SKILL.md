---
name: work-style
description: Use when the user wants to create, view, or change their personal work style (collaboration preferences, ticketing, branch/commit/PR flow, release steps), set up aizack for the first time, or toggle the optional desktop notification.
---

# Work Style

Each user's work style lives in `~/.claude/aizack/work-style.md`, outside the plugin, so it is never published and survives plugin updates. The SessionStart hook loads it into every session.

## Setup (no file yet)

1. Create the folders: `mkdir -p ~/.claude/aizack/principles`.
2. Start from the template at `${CLAUDE_PLUGIN_ROOT}/examples/work-style.example.md`.
3. Fill it in, either way:
   - **Interview:** ask one section at a time and offer sensible defaults. Sections the user skips are removed, not left as placeholders.
   - **Bootstrap:** run `aizack:distill` over the user's recent transcripts and draft the sections from evidence. Show the draft before saving.
4. **Optional desktop notification.** Ask: "Send a desktop notification when Claude finishes a reply? (yes/no)". Write the answer to `~/.claude/aizack/config.json`:
   ```json
   { "notify": true, "recall": { "sessions": 5 } }
   ```
   The default is off.
5. **Optional local principles.** Offer to copy the templates from `${CLAUDE_PLUGIN_ROOT}/examples/principles/` into `~/.claude/aizack/principles/` for company or repo-specific rules.

## View or change

- **View:** show the file.
- **Change:** edit only the section the user names, then show the diff.
- **Toggle notifications:** change `notify` in `config.json`.

## Rules

- The work style describes how this user wants to work. When it conflicts with an aizack skill's default (e.g. whether plans are committed), the work style wins.
- Keep it short and factual, written as rules, not essays.
- Never copy its content into the plugin repo.
