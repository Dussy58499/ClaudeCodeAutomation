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
| Orchestrator | main session (this skill) | only trivial fixes (see below) |

**Trivial fixes**: the main session applies a fix itself, without resuming the engineer, only when **all** of these hold:
- it changes 3 lines or fewer
- it touches only the spec file, never `pages/`, `fixtures/`, `playwright.config.ts` or other shared code
- the reviewer or debugger gave the exact before/after, so nothing has to be designed or re-inspected

Anything else goes back to the **same** `automation-engineer` via `SendMessage` (load it with `ToolSearch("select:SendMessage")`). Do not start a new engineer for fixes, because it would lose the requirements and page-object context. Step 4 verifies every fix, whoever applied it.

## Loop

### 0. Prepare the input
Normalize the request to: goal, steps, acceptance criteria, target (URL or API). If steps or criteria are missing or ambiguous, use the `test-design` skill. If it returns open questions, ask the user before going on. Never invent expected results. This is the single rule for missing requirements, whatever the source (Jira included).

### 1. Write
Start `automation-engineer` with the normalized input. If the request comes from Jira, include the key and summary and tell the engineer to put `// KAN-X: <summary>` at the top of the spec. It follows the workflow in its agent definition (inspect → write → run, at most two fix attempts → reviewer-style self-check → typecheck once; no lint), and reports.

### 2. Debug (only if the engineer reports a failing test)
1. Start `test-debugger` with the spec path, test title and the engineer's error output.
2. Read the diagnosis:
   - **Test defect / timing / data issue**: `SendMessage` the recommended fix to the engineer, which applies it and re-runs.
   - **Product defect**: stop. Do not adapt the test to the bug. Report it to the user and keep the assertion.
   - **Inconclusive**: report the evidence to the user and ask how to proceed.
3. At most **2 debug rounds**. If it still fails, stop and report.

### 3. Review (only once the test passes)
1. Start `test-reviewer` with the list of new or changed files and the acceptance criteria. The review is static: the reviewer does not run tests, lint or typecheck.
2. Triage the findings:
   - **Critical and Major**: always send them to the engineer.
   - **Minor**: send only if they are cheap and clearly correct.
   - **Missing scenarios**: do not implement; list them in the final report as suggestions.
3. Apply trivial fixes yourself (see **Trivial fixes**). `SendMessage` the remaining selected findings to the engineer. It applies them, re-runs the test (no lint or typecheck; step 4 runs them once), and reports. If the fixes touch shared code (`pages/`, `fixtures/`, `playwright.config.ts`), tell the engineer to run the full `npm test` as well, because other specs depend on it.
4. Re-review only if Critical/Major findings were changed. At most **2 review rounds**; then stop and list what is left open.

### 4. Verify and report
Run these yourself, after the last change to any file:
- `npx playwright test <file> --project=chromium --repeat-each=3` (stability check: all 3 runs must pass; one failure means flaky → go back to step 2)
- `npm test` if anything in `pages/`, `fixtures/` or `playwright.config.ts` changed during the loop **and** the engineer did not report a passing full `npm test` after its last change to those files. Skip it only when no shared file changed after that reported run; say in the report that you relied on the engineer's run.
- `npm run typecheck`, **only if any file changed after the engineer's pre-review run** (review or trivial fixes). If nothing changed after review, rely on the engineer's reported result and say so.

**Lint, once per test.** This is the only place in the loop where lint runs; nobody runs it in earlier steps.
1. Run `npm run format`, then `npm run lint`.
2. If lint passes, go on to the report.
3. If it fails, `SendMessage` the lint output to the **same** engineer (or fix it yourself if it is a trivial fix). The engineer fixes it and re-runs the spec. Then run `npm run lint` once more. This is one round only: if lint still fails, stop and list the remaining errors in the report.

Then report:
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
