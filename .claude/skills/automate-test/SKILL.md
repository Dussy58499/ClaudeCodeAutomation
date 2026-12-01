---
name: automate-test
description: Orchestrates test creation end to end in the main session — automation-engineer writes the test, test-debugger diagnoses failures, test-reviewer reviews, and fixes go back to the same engineer. Use for "write a test for <description>", any test request without a Jira key, and from step 4 of jira-workflow. Not for use inside subagents.
---

# Automate a test (main-session orchestration)

Run this in the **main session**. Subagents cannot start other subagents, so the main session is the one that coordinates them.

## Roles
| Role | Who | Edits files? |
|---|---|---|
| Writer and fixer | `automation-engineer` agent | yes |
| Failure diagnosis | `test-debugger` agent | no |
| Code review | `test-reviewer` agent | no |
| Orchestrator | main session (this skill) | only to apply trivial one-line fixes |

All fixes go back to the **same** `automation-engineer` via `SendMessage` (load it with `ToolSearch("select:SendMessage")`). Do not start a new engineer for fixes, because it would lose the requirements and page-object context.

## Loop

### 0. Prepare the input
Normalize the request to: goal, steps, acceptance criteria, target (URL or API). If steps or criteria are missing, use the `test-design` skill. If it returns open questions, ask the user before going on. Never invent expected results.

### 1. Write
Start `automation-engineer` with the normalized input. It runs workflow steps 1–6 from `CLAUDE.md`, self-checks against `test-review-checklist`, and reports.

### 2. Debug (only if the engineer reports a failing test)
1. Start `test-debugger` with the spec path, test title and the engineer's error output.
2. Read the diagnosis:
   - **Test defect / timing / data issue**: `SendMessage` the recommended fix to the engineer, which applies it and re-runs.
   - **Product defect**: stop. Do not adapt the test to the bug. Report it to the user and keep the assertion.
   - **Inconclusive**: report the evidence to the user and ask how to proceed.
3. At most **2 debug rounds**. If it still fails, stop and report.

### 3. Review (only once the test passes)
1. Start `test-reviewer` with the list of new or changed files.
2. Triage the findings:
   - **Critical and Major**: always send them to the engineer.
   - **Minor**: send only if they are cheap and clearly correct.
   - **Missing scenarios**: do not implement; list them in the final report as suggestions.
3. `SendMessage` the selected findings to the engineer. It applies them, re-runs the test and `npm run typecheck`, and reports.
4. Re-review only if Critical/Major findings were changed. At most **2 review rounds**; then stop and list what is left open.

### 4. Verify and report
Run the spec yourself once: `npx playwright test <file> --project=chromium`. Then report:
- files changed
- scenarios covered (step → assertion mapping)
- commands run and their real results
- debugger classification, if any
- review findings applied, skipped (with reason), and suggested extra scenarios

Never claim a pass you did not see.

## Stop conditions
- Product defect found.
- 2 debug rounds or 2 review rounds used up.
- Open requirement questions that only the user can answer.
