---
name: playwright-debugging
description: How to investigate failing or flaky Playwright tests in this project — where traces and artifacts are, how to re-run with tracing, how to classify a failure, and which fixes are not allowed. Used by test-debugger and by automation-engineer during its own fix attempts.
---

# Playwright debugging

## Where the evidence is
- Locally `retries` is 0 and `trace` is `on-first-retry`, so a normal local run produces **no trace**. Re-run with tracing on:
  `npx playwright test <file> --project=chromium -g "<test title>" --trace on`
- Artifacts land in `test-results/<test-folder>/` (`trace.zip`, `test-failed-*.png`, `video.webm`, `error-context.md`).
- Start with `error-context.md` (page snapshot at failure) and the `test-failed-*.png` screenshot (the Read tool shows images).
- For the action-by-action log, extract the trace: `unzip -o test-results/<test-folder>/trace.zip -d test-results/<test-folder>/trace` and grep `trace.trace` (one JSON event per line) for the failing call.
- Never run `npx playwright show-trace`, `show-report`, `--ui` or `--debug`: they open an interactive viewer that never exits and blocks the agent.
- Use Playwright MCP to reproduce the steps in a live browser and check whether the selector or behavior exists.

## Procedure
1. Re-run the narrowest failing test with `--trace on`.
2. Inspect the exact error, call log, trace, screenshot, video and `error-context.md`.
3. Classify the failure:
   - product defect
   - test defect (locator/assertion/setup)
   - test data or environment issue
   - timing or synchronization issue
   - intermittent/flaky behavior (re-run with `--repeat-each=5` to confirm)
4. Identify the strongest evidence and the likely root cause.
5. Choose the smallest safe fix, as a concrete code change (file, line, before/after).

## Rules
- Do not delete or skip a failing test to make the suite green.
- Do not weaken an assertion without explaining the loss of coverage.
- No arbitrary `waitForTimeout` calls.
- Do not change product code.
- Do not claim a root cause as certain when the evidence is inconclusive.
- If it is a product defect, say so plainly and keep the assertion; do not adapt the test to the bug.
