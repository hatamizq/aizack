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
Then run `/aizack:work-style` once to set up your personal work style (and the optional desktop notification).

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
| `work-style` | Create or edit your personal work style; toggle the notification |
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
| Fact-Forcing Gate | PreToolUse (Bash, Edit, Write) | Requires investigation before the first edit of each file, and before destructive or routine commands (GateGuard) |
| Session context | SessionStart | Injects your work style, your local principles list, and a digest of recent sessions in this project |
| Plan routing | PreToolUse (Skill) | Redirects `execute-plan` to `plan-executor` when the main context exceeds ~150k tokens |
| Desktop notification | Stop | **Off by default**; enable with `"notify": true` |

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

## Personal files (never in this repo)

Everything personal lives in `~/.claude/aizack/`:
```
~/.claude/aizack/
├── work-style.md          your work style (template: examples/work-style.example.md)
├── principles/*.md        company/repo-specific rules that extend the principle skills (templates: examples/principles/)
├── config.json            { "notify": false, "recall": { "sessions": 5 } }
└── distill-state.json     last distill run
```

Local principles extend the built-in principle skills and win on conflict. Keep company-specific rules there, not in a fork of this public repo.

## Settings
| Env var | Effect |
|---|---|
| `AIZACK_HOME` | Overrides `~/.claude/aizack` |
| `AIZACK_PLAN_EXECUTOR_OFF=1` | Disables the plan-routing hook |
| `AIZACK_PLAN_EXECUTOR_MIN_CONTEXT` | Token threshold for routing (default 150000) |
| `GATEGUARD_STATE_DIR` | Where the gate keeps its per-session state (default `~/.gateguard`) |

## Develop

```
claude --plugin-dir ~/path/to/aizack     # load without installing
/plugin marketplace update aizack        # after pushing changes
```

Requires Node.js (for hooks and scripts).

## Credits

Adapted from [superpowers](https://github.com/obra/superpowers) (Jesse Vincent) and [everything-claude-code](https://github.com/affaan-m/everything-claude-code) (Affaan Mustafa), including [GateGuard](https://github.com/zunoworks/gateguard). All are MIT-licensed; see [NOTICE](NOTICE).

## License

MIT
