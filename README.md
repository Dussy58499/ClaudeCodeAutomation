# SauceDemo QA Automation

Playwright + TypeScript end-to-end tests for https://www.saucedemo.com/, written with Claude Code from Jira tasks or plain-language requests.

## Setup

```bash
npm install
npx playwright install
cp .env.example .env   # then fill in the values
```

| Variable | Purpose |
|---|---|
| `BASE_URL` | Optional; defaults to https://www.saucedemo.com/ |
| `SAUCE_PASSWORD` | Password for the saucedemo test users |
| `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` | Jira access for the `jira` CLI |

In CI, `SAUCE_PASSWORD` comes from the GitHub Actions secret of the same name.

## Running tests

```bash
npm test                                            # all browsers
npx playwright test tests/login.spec.ts --project=chromium
npm run report                                      # open the HTML report
npm run typecheck
```

## Creating tests with Claude Code

| You say | What happens |
|---|---|
| `pick up KAN-5` | Fetches the Jira task, moves it to In Progress, writes and runs the test, appends a note and moves it to Done |
| `write a test for <description>` | Same test-creation workflow, without touching Jira |

The workflow and project rules are in `CLAUDE.md`. Skills and agents live in `.claude/`:

- `skills/playwright` — coding standards
- `skills/test-design` — turning requirements into scenarios
- `skills/jira-workflow` — Jira steps for `pick up KAN-X`
- `agents/automation-engineer`, `agents/test-reviewer`, `agents/test-debugger`

## Jira CLI

```bash
npm run jira -- list KAN
npm run jira -- get KAN-5
npm run jira -- move KAN-5 "In Progress"
npm run jira -- move KAN-5 Done --test tests/login-keyboard-masking.spec.ts   # re-runs the test first
npm run jira -- note KAN-5 "text to append"
```
