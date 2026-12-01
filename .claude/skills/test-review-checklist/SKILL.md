---
name: test-review-checklist
description: Review checklist for Playwright/TypeScript tests in this project — project rules, general quality checks, severity levels and finding format. Used by test-reviewer for reviews and by automation-engineer for self-checks before handing a test over.
---

# Test review checklist

## Project checklist (from `CLAUDE.md`)
- Each input step is wrapped in `test.step()` with a matching name.
- Each acceptance criterion has at least one `expect()`. No criterion is missing, and no assertion checks something that was not in the requirements.
- `test` and `expect` are imported from `fixtures/test`, not `@playwright/test`.
- Locators live in Page Objects in `pages/` (extending `BasePage`), and new Page Objects are registered in `fixtures/test.ts`.
- Locator priority: `getByRole` / `getByLabel` / `getByPlaceholder` / `getByText` first, `getByTestId` only as a fallback. No XPath, no raw CSS such as `locator('[data-test=...]')`.
- Native `<select>` uses `selectOption()`.
- No hardcoded passwords; they come from `getPassword()`.
- File name is `<feature>[-<aspect>].spec.ts` in kebab-case, one feature per file, with a `// KAN-X: <summary>` comment when tied to Jira.

## General checklist
- Does each test verify observable user or API behavior?
- Are expected results supported by requirements or existing product behavior?
- Are positive, negative, and important boundary cases covered?
- Are assertions web-first and retrying? Flag `expect(await locator.count())...`, `expect(await locator.textContent())...` and similar; use `toHaveCount`, `toHaveText` and so on.
- Can tests run independently and in parallel?
- Are retries, timeouts, and waits used appropriately (no `waitForTimeout`)?
- Is the code consistent with the repository's TypeScript and Playwright conventions?

## Severity
- **Critical**: the test can give false confidence or corrupt shared/test data.
- **Major**: an important coverage or reliability issue, or a broken `CLAUDE.md` rule.
- **Minor**: a maintainability or style improvement.

## Finding format
For each finding: `file:line`, why it matters, and a concrete fix (before/after code). List missing scenarios separately, as suggestions only.
