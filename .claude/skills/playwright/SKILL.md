---
name: playwright
description: Apply project-aligned Playwright and TypeScript practices (locators, web-first assertions, Page Objects, fixtures, secrets) when creating, editing, or reviewing browser and API automation tests.
---

# Playwright + TypeScript standards

## First inspect the project
Read `package.json`, `playwright.config.*`, nearby tests, `pages/`, `fixtures/`. Match existing conventions.

## Locators
- Role-based first: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`.
- `getByTestId` only as a fallback when no accessible locator is stable. `testIdAttribute` is `data-test`, so `getByTestId('title')` matches `data-test="title"`.
- Never use XPath. Never use raw CSS attribute selectors like `locator('[data-test="..."]')`; use `getByTestId`. Avoid selectors tied to layout, generated classes or DOM depth.
- Do not guess selectors. Verify them with Playwright MCP before writing the test.
- Native `<select>`: `selectOption()`. Custom hover menus: hover, then click the option.

## Page Objects
- All locators live in Page Objects in `pages/`; specs never build locators inline.
- Extend `BasePage` and set `protected readonly path`.
- Declare locators as `readonly` fields, assigned in the constructor.
- One method per user intent (`login(user, pass)`, `addToCart(name)`), not one per click.
- No assertions inside Page Objects; tests assert.
- Register every Page Object as a fixture in `fixtures/test.ts`; tests import `test` and `expect` from `fixtures/test`.

## Assertions and synchronization
- Use web-first assertions (`toBeVisible`, `toHaveText`, `toHaveCount`, `toHaveURL`, `toHaveValue`, etc.) — they retry.
- Do not await a value and then assert on it (`expect(await items.count()).toBeGreaterThan(0)`, `expect(await el.textContent()).toBe(...)`). These do not retry. Use `await expect(items).not.toHaveCount(0)` or `toHaveText`.
- Prefer auto-waiting and condition-based waits. No `waitForTimeout` except for a documented, unavoidable reason.
- For known-slow flows use `test.slow()` or a per-assertion `timeout`, not sleeps.
- Assert meaningful outcomes, not merely that an action did not throw.

## Test structure
- Wrap each requirement step in `test.step('<step name>', ...)`, named after the input step.
- Each acceptance criterion maps to at least one `expect()`.
- Keep tests independent; shared setup goes in `beforeEach` or fixtures.

## Test quality
- Use isolated test data and deterministic setup.
- Never hardcode credentials or real user data; read passwords with `getPassword()` from `fixtures/credentials.ts` (values come from `.env`).
- Avoid depending on test execution order.
- Use API setup only when it makes the UI test more reliable and does not bypass the behavior under test.

## TypeScript
- Use explicit types where they improve clarity.
- Avoid `any` unless justified.
- Keep helpers small and intention-revealing.

## API testing
- Use Playwright's `request` fixture or `APIRequestContext` according to project conventions.
- Verify status, response body/schema-relevant fields, and important side effects when applicable.
- Do not assume an HTTP 200 alone means the operation succeeded.
