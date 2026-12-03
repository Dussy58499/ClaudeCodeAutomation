# SauceDemo QA Automation

Playwright + TypeScript end-to-end tests for https://www.saucedemo.com/, written with Claude Code from Jira tasks, plain-language requests, user stories, bug reports or API specs.

## Setup

```bash
npm install            # also enables the git pre-commit hook (.githooks/)
npx playwright install chromium
cp .env.example .env   # then fill in the values
```

| Variable | Purpose |
|---|---|
| `BASE_URL` | Optional; defaults to https://www.saucedemo.com/ |
| `SAUCE_PASSWORD` | Password shared by the saucedemo test users |
| `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, `JIRA_PROJECT_KEY` | Jira access for the `jira` CLI |

In CI, `SAUCE_PASSWORD` comes from the GitHub Actions secret of the same name.

## Running tests

Only the `chromium` project is configured.

```bash
npm test                                            # whole suite
npx playwright test tests/login.spec.ts --project=chromium
npm run test:headed                                 # with a visible browser
npm run report                                      # open the HTML report
npm run typecheck
```

## Lint and formatting

```bash
npm run format   # Prettier
npm run lint     # project rules (scripts/lint-tests.ts) + Prettier check
```

`npm run lint` enforces the mechanical test rules listed in `CLAUDE.md` ("Project-specific rules"). For a justified exception, add `// lint-allow <rule-id>: <reason>` on or above the line.

Run `npm run format`, then `npm run lint`, before every commit. The pre-commit hook enforces this; do not bypass it with `--no-verify`.

## CI

`.github/workflows/playwright.yml` runs on every push and pull request: `npm ci` → install browsers → `typecheck` → `lint` → `playwright test` (CI retries a failing test 2 times and records a trace on the first retry).

## Creating tests with Claude Code

| You say | What happens |
|---|---|
| `pick up KAN-5` | Fetches the Jira task, moves it to In Progress, creates the test, moves the task to Done (the CLI re-runs the test first) and appends a note |
| `write a test for <description>` | The same test-creation workflow, without touching Jira |

The main session coordinates the work with the `automate-test` skill:

1. **Prepare.** Normalize the request into a goal, steps, acceptance criteria and a target. If something is missing, `test-design` turns it into scenarios and raises open questions. Expected results are never invented.
2. **Write.** `automation-engineer` checks selectors with Playwright MCP, writes the spec and Page Objects, runs the spec, checks its own work against the review checklist and runs typecheck.
3. **Debug.** If the test fails, `test-debugger` diagnoses it, and the fix goes back to the same engineer (at most 2 rounds). A product defect stops the loop: the assertion stays.
4. **Review.** `test-reviewer` does a static review; Critical and Major findings go back to the engineer (at most 2 rounds).
5. **Verify.** The main session runs the spec 3 times in a row, then typecheck, format and lint, and reports the results.

Each input step becomes one `test.step()`, and each acceptance criterion becomes at least one `expect()`.

### Where the instructions live

| File | Content |
|---|---|
| `CLAUDE.md` | Project overview, commands, lint-enforced rules, triggers (loaded in every session and subagent) |
| `.claude/skills/automate-test` | Orchestration loop (main session only) |
| `.claude/skills/jira-workflow` | Jira steps for `pick up KAN-X` |
| `.claude/skills/playwright` | Coding standards: locators, Page Objects, assertions, test structure |
| `.claude/skills/test-design` | Turning requirements into scenarios |
| `.claude/skills/test-review-checklist` | Review checklist, severities, finding format |
| `.claude/skills/playwright-debugging` | Evidence locations, failure classification, forbidden fixes |
| `.claude/agents/automation-engineer` | Writes and fixes tests (preloads `playwright`, `test-review-checklist`, `playwright-debugging`) |
| `.claude/agents/test-debugger` | Diagnoses failures, does not edit (preloads `playwright`, `playwright-debugging`) |
| `.claude/agents/test-reviewer` | Static review, does not edit (preloads `playwright`, `test-review-checklist`) |

Each rule has one home; other files point to it instead of repeating it.

## Project layout

```
tests/      specs, <feature>[-<aspect>].spec.ts, one feature per file
pages/      Page Objects (extend BasePage)
fixtures/   test.ts exposes Page Objects as fixtures; credentials.ts reads passwords from .env
src/        Jira client (jira.ts) and CLI (jira-cli.ts)
scripts/    lint-tests.ts, setup-hooks.mjs
.githooks/  pre-commit hook (runs npm run lint)
```

## Jira CLI

```bash
npm run jira -- list KAN
npm run jira -- get KAN-5
npm run jira -- move KAN-5 "In Progress"
npm run jira -- move KAN-5 Done --test tests/login-keyboard-masking.spec.ts   # re-runs the test first; refuses if it fails
npm run jira -- note KAN-5 "text to append"
```
