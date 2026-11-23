# SauceDemo QA Automation

Playwright + TypeScript tests for https://www.saucedemo.com/, created from any requirement source: a Jira task, a plain-language request, a user story, a bug report or an API spec.

## Project layout
- `tests/` — spec files named `<feature>[-<aspect>].spec.ts` in kebab-case (e.g. `login.spec.ts`, `login-keyboard-masking.spec.ts`); one feature per file; `// KAN-X: <summary>` comment at the top when tied to Jira
- `pages/` — Page Objects (extend `BasePage`)
- `fixtures/test.ts` — exposes Page Objects as fixtures; import `test` and `expect` from here
- `src/jira.ts`, `src/jira-cli.ts` — Jira client and CLI (used only by the `jira-workflow` skill)

## Commands
- `npx playwright test <file> --project=chromium` — run one spec
- `npm test` — run everything
- `npm run typecheck` — TypeScript check

## Workflow (any source)
1. Normalize the input to: goal, steps, acceptance criteria, target (URL or API). If steps or criteria are missing, use the `test-design` skill or ask. Do not invent expected results.
2. Inspect the application with Playwright MCP to find real selectors.
3. Write the test in `tests/`, reusing existing `pages/` and `fixtures/`.
4. Wrap each input step in `test.step()` with a matching name.
5. Turn every acceptance criterion into an `expect()` assertion.
6. Run the test and fix failures until it passes. If it still fails after two fix attempts, hand it to the `test-debugger` agent.
7. Once it passes, have the `test-reviewer` agent review the new or changed test and apply its relevant findings, then re-run.
8. Report files changed, scenarios covered and commands run.

Coding standards live in the `playwright` skill.

## Project-specific rules
- Locators: role-based first (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`). `getByTestId` only as a fallback. Never XPath.
- Verify every selector with Playwright MCP before using it.
- Dropdown menus: hover first, then click the option.

## Triggers
- "pick up KAN-X" — the source is Jira; use the `jira-workflow` skill.
- "write a test for <description>" or any request without a Jira key — run the workflow above. Do not touch Jira.
