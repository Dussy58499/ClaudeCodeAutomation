# SauceDemo QA Automation

Playwright + TypeScript tests for https://www.saucedemo.com/, created from any requirement source: a Jira task, a plain-language request, a user story, a bug report or an API spec.

## Stack
- **Node.js + TypeScript + Playwright** (`@playwright/test`). npm is the package manager.
- **Python is not installed** on this machine and is not part of the project. Never use `python`, `pip` or Python scripts — for any helper script or one-off data processing use Node (`node -e "..."`) or TypeScript run with `npx tsx <file>.ts`.

## Project layout
- `tests/` — spec files named `<feature>[-<aspect>].spec.ts` in kebab-case (e.g. `login.spec.ts`, `login-keyboard-masking.spec.ts`); one feature per file; `// KAN-X: <summary>` comment at the top when tied to Jira
- `pages/` — Page Objects (extend `BasePage`)
- `fixtures/test.ts` — exposes Page Objects as fixtures; import `test` and `expect` from here
- `src/jira.ts`, `src/jira-cli.ts` — Jira client and CLI (used only by the `jira-workflow` skill)

## Commands
- `npx playwright test <file> --project=chromium` — run one spec
- `npm test` — run everything
- `npm run typecheck` — TypeScript check
- `npm run lint` — checks the mechanical rules below (`scripts/lint-tests.ts`) and Prettier formatting. Runs once per test, in the final check of the `automate-test` skill, and **before every commit** (`npm run format`, then `npm run lint`; do not commit until it passes). A git pre-commit hook (`.githooks/pre-commit`, enabled by `npm install` through the `prepare` script) enforces it; never bypass it with `--no-verify`. CI also runs it on every push and PR
- `npm run format` — auto-format with Prettier (`.prettierrc.json`); run it right before lint

## How tests are created
Test creation is orchestrated by the `automate-test` skill in the main session (`automation-engineer` writes → `test-debugger` diagnoses failures → `test-reviewer` reviews → fixes go back to the engineer). Subagents cannot start other subagents, so orchestration always runs in the main session. Requirements are normalized in step 0 of that skill; never invent expected results.

Skills: coding standards in `playwright`, review checklist in `test-review-checklist`, debugging procedure in `playwright-debugging`.

## Project-specific rules
`npm run lint` enforces the mechanical ones (imports, inline locators, XPath, raw `[data-test]` CSS, `waitForTimeout`, `expect(await ...)`, hardcoded passwords, assertions in Page Objects, spec file names). A justified exception needs `// lint-allow <rule-id>: <reason>` on or above the line.

Locator priority, Page Object, assertion and test-structure rules live in the `playwright` skill.

## Triggers
- "pick up KAN-X" — the source is Jira; use the `jira-workflow` skill.
- "write a test for <description>" or any request without a Jira key — use the `automate-test` skill. Do not touch Jira.
