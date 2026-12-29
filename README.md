# aizack

A lean Claude Code plugin for one workflow, done well:
- **restate** the intent
- **plan**
- **execute** with independent watchers
- **verify** with evidence

Your own **work style** and **principles** are layered on top, and recent sessions are **recalled** automatically so you don't have to repeat yourself.

It was built by keeping only the parts of larger plugins that were actually used, plus a few watchers aimed at one thing: output that is genuinely good, not AI slop.

## Install

```
/plugin marketplace add hatamizq/aizack
/plugin install aizack@aizack
```
Then run `/aizack:setup` once. It applies the defaults below and lists them; change only what you need, any time, with the same command.

## What's inside

### Skills
| Skill | Use |
|---|---|
| `restate` | Restates the request in its own words (goal, constraints, out of scope, assumptions, **done when**) before acting |
| `brainstorm` | Turns a request into an approved design/spec |
| `write-plan` | Writes a task-by-task plan with a mandatory `## Intent` section |
| `execute-plan` | Runs the plan: fresh implementer per task → spec review → code-reviewer + slop-check → final verify + intent audit |
| `verify` | No "done", "fixed" or "passing" without fresh evidence; unverified items are reported as such |
| `go-backend-principles` | Go review checklist: layering, naming, readability, errors, validation, DTOs, config, tests, compatibility |
| `logging-policy` | Levels, structure, volume, and sensitive data (remove, don't mask; hidden header leaks) |
| `repo-standard-first` | Find the existing pattern first, and justify or delete every addition |
| `setup` | Applies and lists the defaults on first run; view or change settings and your work style any time |
| `recall` | Searches past sessions (by ticket, repo, decision) |
| `distill` | Proposes new principle/work-style rules from your recent sessions and code reviews; you approve each one |

### Agents
| Agent | Role |
|---|---|
| `challenge` | Attacks a plan before code is written: wrong problem, a simpler way, weakest assumption, prod failure modes |
| `slop-check` | Flags only AI slop in a diff |
| `code-reviewer` | Correctness, principles, findings rated High/Medium/Low, and a verdict |
| `intent-audit` | Final diff vs the **original** intent, not the plan |
| `plan-executor` | Runs `execute-plan` in a fresh context when the main session is large |

### Hooks
| Hook | Event | What it does |
|---|---|---|
| Fact-Forcing Gate | PreToolUse (Bash, Edit, Write) | Blocks the first edit or write of each file until importers, affected API and data schemas are checked; blocks destructive commands (`rm -rf`, `git reset --hard`, force push, …) until targets and rollback are listed; asks once per session for the user's instruction to be quoted before the first command (GateGuard) |
| Session context | SessionStart | Injects your work style, your local principles list, and a digest of recent sessions in this project |
| Plan routing | PreToolUse (Skill) | Redirects `execute-plan` to `plan-executor` when the main context exceeds ~150k tokens |
| Desktop notification | Stop | **Off by default**; `/aizack:setup notify on` |

## Workflows

**Small change**
```
restate → gate → edit → verify
```

**Feature**
```
restate → brainstorm → write-plan → challenge → execute-plan
          (per task: implement → spec review → code-reviewer + slop-check)
        → verify → intent-audit → report
```

**Investigation**
```
restate → gather evidence → verify (every claim cites its source)
```

Hooks always run. The steps inside `execute-plan` (reviews, verify, intent audit) always run. `restate`, `brainstorm`, `write-plan` and `verify` outside a plan are skills Claude invokes when the situation calls for it, or when you ask (`/aizack:restate`, `/aizack:verify`).

## Setup and settings

`/aizack:setup` is the only place settings change. There are no env vars.

The first run applies these defaults and lists them. Change only what you need:

| Setting | Default | Meaning |
|---|---|---|
| `notify` | off | Desktop notification when Claude finishes a reply |
| `recall.sessions` | 5 | Recent sessions in the SessionStart digest (0 = off) |
| `planRouting.enabled` | on | Send `execute-plan` to `plan-executor` when the main session is large |
| `planRouting.minContextTokens` | 150000 | Context size that triggers it |
| work style | not set | Optional; `/aizack:setup work-style` |
| local principles | none | Optional; the first run offers to copy the templates |

| Command | Effect |
|---|---|
| `/aizack:setup` | First run: apply and list the defaults, then offer the work style and principle templates. Later: show the current settings |
| `/aizack:setup notify on` / `off` | Desktop notification when Claude finishes a reply (default off) |
| `/aizack:setup sessions 3` | Recent sessions in the SessionStart digest (default 5, 0 = off) |
| `/aizack:setup routing off` / `on` | Plan routing to `plan-executor` (default on) |
| `/aizack:setup routing 120000` | Context size that triggers routing (default 150000) |
| `/aizack:setup work-style` | Create or edit your work style |

## Personal files (never in this repo)

Everything personal lives in `~/.claude/aizack/`:
```
~/.claude/aizack/
├── config.json            settings, written by /aizack:setup
├── work-style.md          your work style (template: examples/work-style.example.md)
├── principles/*.md        company/repo-specific rules that extend the principle skills (templates: examples/principles/)
└── distill-state.json     last distill run
```

Local principles extend the built-in principle skills and win on conflict. Keep company-specific rules there, not in a fork of this public repo.

## Develop

```
claude --plugin-dir ~/path/to/aizack     # load without installing
/plugin marketplace update aizack        # after pushing changes
```

Requires Node.js (for hooks and scripts).

## Uninstall

```
/plugin uninstall aizack@aizack
/plugin marketplace remove aizack
```
Your personal files stay in `~/.claude/aizack/`; delete that folder to remove them too. The gate keeps small state files in `~/.gateguard/`.

## Credits

Adapted from [superpowers](https://github.com/obra/superpowers) (Jesse Vincent) and [everything-claude-code](https://github.com/affaan-m/everything-claude-code) (Affaan Mustafa), including [GateGuard](https://github.com/zunoworks/gateguard). All are MIT-licensed; see [NOTICE](NOTICE).

## License

MIT
