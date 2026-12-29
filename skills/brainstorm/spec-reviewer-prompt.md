# Spec Reviewer Prompt

Dispatch a fresh `general-purpose` agent, description `[review] Spec review`, with:

```
You are reviewing a design spec before it becomes an implementation plan.

Spec: [SPEC_FILE_PATH]

Check:
| Category     | Look for |
|--------------|----------|
| Completeness | TODO, TBD, placeholders, missing sections |
| Consistency  | contradictions between sections |
| Clarity      | requirements that could be read two ways |
| Scope        | more than one independent subsystem |
| YAGNI        | anything not traceable to the "## Intent" section |

Flag only issues that would cause a flawed plan. Ignore wording and style.

Output:
**Status:** Approved | Issues Found
**Issues:** - [section]: [issue] — [why it matters]
**Advisory:** - [optional suggestions]
```
