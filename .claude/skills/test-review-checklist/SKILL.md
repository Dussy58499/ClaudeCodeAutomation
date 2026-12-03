---
name: test-review-checklist
description: Review checklist for Playwright/TypeScript tests in this project — project rules, general quality checks, severity levels and finding format. Used by test-reviewer for reviews and by automation-engineer for self-checks before handing a test over.
---

# Test review checklist

## Automated checks
The mechanical rules listed in `CLAUDE.md` ("Project-specific rules") are enforced by `npm run lint`, which the main session runs after review. Flag violations you notice, but do not audit them line by line; spend the review on the checks below. Every `// lint-allow` comment needs a convincing reason; question weak ones.

## Project checklist
The coding standards are defined in the `playwright` skill. Check by hand what lint cannot:
- Each input step is wrapped in `test.step()` with a matching name.
- Each acceptance criterion has at least one `expect()`. No criterion is missing, and no assertion invents an expected result that is not in the requirements (checkpoint assertions below are the exception).
- **Checkpoint assertions.** Every step that navigates or changes page state (login, opening a page, submitting a form, clicking "Checkout", "Continue", "Finish") ends with an assertion that the step worked before the next step starts: `toHaveURL` for navigation, plus a visible heading or key element of the new state where useful. These check that the step happened, using behavior you saw in the app, so they are required even when the acceptance criteria do not mention them. Missing checkpoint after navigation = **Major**.
- **Assertion strength.** For each assertion, ask: could the test still pass if the feature were broken? Prefer exact values over mere presence (`toHaveText('1')` over `toBeVisible()`, `toHaveURL(/inventory\.html/)` over no URL check, `toHaveCount(n)` over `not.toHaveCount(0)`) when the requirement or the app gives a concrete value. A test that only clicks through without verifying outcomes = **Critical**.
- Locator choice follows the priority in the `playwright` skill (accessible locators before `getByTestId`); native `<select>` uses `selectOption()`.
- New Page Objects follow the `playwright` skill's Page Object rules and are registered in `fixtures/test.ts`.
- One feature per file, with the Jira comment described in `CLAUDE.md`.

## General checklist
- Does each test verify observable user or API behavior?
- Are expected results supported by requirements or existing product behavior?
- Are positive, negative, and important boundary cases covered?
- **Absence checks** (`toBeHidden()`, `not.toBeVisible()`, `toHaveCount(0)`, `not.toHaveText(...)`) also pass when the locator matches nothing, so a typo or a changed test id makes them pass silently. Each one needs an earlier **presence check on the same locator** in the same test (for example `toBeVisible()` or `toHaveText('1')` before the action that removes it). Missing presence check on an acceptance criterion = **Major**.
- Can tests run independently and in parallel?
- Are retries and timeouts used appropriately?
- Is the code consistent with the repository's TypeScript and Playwright conventions?

## Severity
- **Critical**: the test can give false confidence or corrupt shared/test data.
- **Major**: an important coverage or reliability issue, or a broken `CLAUDE.md` rule.
- **Minor**: a maintainability or style improvement.

## Finding format
For each finding: `file:line`, why it matters, and a concrete fix (before/after code). List missing scenarios separately, as suggestions only.
