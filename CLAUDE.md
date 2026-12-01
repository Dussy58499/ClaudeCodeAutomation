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
1. Normalize the input to: goal, steps, acceptance criteria, target (URL or API). If steps or criteria are missing, use the `test-design` skill or ask. Do not invent expected results; if `test-design` returns open questions, get answers before writing code.
2. Inspect the application with Playwright MCP to find real selectors.
3. Write the test in `tests/`, reusing existing `pages/` and `fixtures/`. New locators go into a Page Object; new Page Objects are registered in `fixtures/test.ts`.
4. Wrap each input step in `test.step()` with a matching name.
5. Turn every acceptance criterion into an `expect()` assertion.
6. Run the test and fix failures until it passes (at most two fix attempts).
7. Debugging, review and the final report are orchestrated by the `automate-test` skill.

Orchestration (who writes, debugs, reviews and fixes) is in the `automate-test` skill and always runs in the main session, because subagents cannot start other subagents.

Skills: coding standards in `playwright`, review checklist in `test-review-checklist`, debugging procedure in `playwright-debugging`.

## Project-specific rules
- Locators: role-based first (`getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`). `getByTestId` only as a fallback (`testIdAttribute` is set to `data-test`). Never XPath, never raw CSS like `locator('[data-test=...]')`.
- Verify every selector with Playwright MCP before using it.
- Native `<select>` (e.g. the product sort on the inventory page): use `selectOption()`.
- Custom dropdown/hover menus: hover first, then click the option.

## Triggers
- "pick up KAN-X" — the source is Jira; use the `jira-workflow` skill.
- "write a test for <description>" or any request without a Jira key — use the `automate-test` skill. Do not touch Jira.
