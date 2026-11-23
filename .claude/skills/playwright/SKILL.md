---
name: playwright
description: Apply project-aligned Playwright and TypeScript practices when creating, editing, or reviewing browser and API automation tests.
---

# Playwright + TypeScript standards

## First inspect the project
Read `package.json`, `playwright.config.*`, nearby tests, fixtures, and helper files. Match existing conventions.

## Locators
- Role-based first: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`.
- `getByTestId` only as a fallback when no accessible locator is stable.
- Never use XPath. Avoid selectors tied to layout, generated classes or DOM depth.
- Do not guess selectors. Verify them with Playwright MCP before writing the test.

## Assertions and synchronization
- Use Playwright web-first assertions (`toBeVisible`, `toHaveText`, `toBeEnabled`, etc.).
- Prefer auto-waiting and condition-based waits.
- Avoid fixed sleeps except for a documented, unavoidable reason.
- Assert meaningful outcomes, not merely that an action did not throw.

## Test quality
- Keep tests independent and readable.
- Use isolated test data and deterministic setup.
- Use fixtures for reusable setup/teardown.
- Never hardcode credentials or real user data; keep secrets in environment variables or the project's secret manager.
- Avoid depending on test execution order.
- Use API setup only when it makes the UI test more reliable and does not bypass the behavior under test.

## TypeScript
- Use explicit types where they improve clarity.
- Avoid `any` unless justified.
- Follow existing linting and formatting rules.
- Keep helpers small and intention-revealing.

## API testing
- Use Playwright's `request` fixture or `APIRequestContext` according to project conventions.
- Verify status, response body/schema-relevant fields, and important side effects when applicable.
- Do not assume an HTTP 200 alone means the operation succeeded.
