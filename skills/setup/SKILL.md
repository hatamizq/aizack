---
name: setup
description: Use when the user runs /aizack:setup, sets aizack up for the first time, or wants to view or change any aizack setting (notification, recall sessions, plan routing) or their work style. Handles "/aizack:setup notify off", "/aizack:setup routing 120000", "/aizack:setup work-style".
---

# Setup

All aizack settings and personal files live in `~/.claude/aizack/`, outside the plugin, so they survive updates and are never published:
```
~/.claude/aizack/
├── config.json       settings (change only through the CLI below)
├── work-style.md     your work style, loaded into every session
└── principles/*.md   local rules that extend the principle skills
```

## Settings CLI
Always change settings through this script; never hand-edit `config.json`:
```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/setup/config.js" show
node "${CLAUDE_PLUGIN_ROOT}/skills/setup/config.js" set <key> <value>
node "${CLAUDE_PLUGIN_ROOT}/skills/setup/config.js" init
```

| Key (alias) | Default | Meaning |
|---|---|---|
| `notify` | off | Desktop notification when Claude finishes a reply |
| `recall.sessions` (`sessions`) | 5 | Recent sessions in the SessionStart digest (0 = off) |
| `planRouting.enabled` (`routing on/off`) | on | Redirect execute-plan to plan-executor when the main context is large |
| `planRouting.minContextTokens` (`routing <n>`) | 150000 | Context size that triggers the redirect |

## What to do, by argument

**`/aizack:setup` with no `config.json` yet: defaults first.** Don't run a question-by-question wizard.
1. Run `config.js init`. This writes every setting with its default and creates `~/.claude/aizack/principles/`.
2. Show the defaults that are now active:
   ```
   aizack is set up with defaults:
     notify                        off      desktop notification when I finish a reply
     recall.sessions               5        recent sessions shown at session start
     planRouting.enabled           on       send plan execution to a fresh agent when this session is large
     planRouting.minContextTokens  150000   size that triggers it
     work style                    not set
     local principles              none
   Change anything with /aizack:setup <key> <value>, e.g. `notify on`, `sessions 3`, `routing 120000`.
   ```
3. Then offer the two optional extras in one short line each, and do only what the user picks:
   - "Create your work style now? (interview / draft from past sessions / later)": see `/aizack:setup work-style` below
   - "Copy the principle templates for company or repo-specific rules? (yes/no)": if yes, copy any of `${CLAUDE_PLUGIN_ROOT}/examples/principles/*.md` that don't already exist into `~/.claude/aizack/principles/`

**`/aizack:setup` when already set up:** run `config.js show`, summarize the work style in 2–3 lines, and ask what to change.

**`/aizack:setup <key> <value>`** (e.g. `notify off`, `routing 120000`, `sessions 3`): run `config.js set <key> <value>` and report the new value. If the CLI errors, show the error and the valid values.

**`/aizack:setup work-style`:** create or edit the work style.
- **No file yet:** start from `${CLAUDE_PLUGIN_ROOT}/examples/work-style.example.md`. Either interview the user one section at a time, or run `aizack:distill` over their recent sessions to draft it from evidence. Remove sections the user skips; don't leave placeholders. Show the draft before saving.
- **File exists:** ask which section to change, edit only that section, and show the diff.

## Rules
- The work style wins over aizack's defaults, e.g. on whether plans are committed or how PRs are opened.
- Keep the work style short and factual: rules, not essays.
- Never copy personal settings or the work style into the plugin repo.
- Changes take effect on the next session start for the digest and work style, and immediately for hooks such as notify and routing.
