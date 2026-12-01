---
name: test-design
description: Design risk-based manual and automated test scenarios from requirements, user stories, acceptance criteria, and API contracts.
---

# Test design workflow

1. Extract actors, preconditions, inputs, business rules, state changes, and expected outcomes.
2. Separate explicit requirements from assumptions and open questions.
3. Identify risks and prioritize high-impact behavior.
4. Select applicable techniques:
   - Equivalence Partitioning (EP)
   - Boundary Value Analysis (BVA)
   - Decision Tables
   - State Transition Testing
   - Pairwise testing when combinations are large
   - Error guessing based on product context
5. Cover positive, negative, and boundary behavior.
6. Consider permissions, session state, duplicate submissions, network errors, and persistence where relevant.
7. Map each scenario to a requirement or explain why it is exploratory.

## SauceDemo context (for error guessing)
Test users, all sharing one password (`SAUCE_PASSWORD`):
- `standard_user` — normal behavior
- `locked_out_user` — login is rejected with a locked-out error
- `problem_user` — broken images and some broken actions
- `performance_glitch_user` — slow responses
- `error_user` — some actions fail
- `visual_user` — visual differences

Use these as data partitions. Confirm the actual behavior with Playwright MCP before treating it as an expected result.

## Output format
Output feeds step 1 of the `CLAUDE.md` workflow, so for each scenario provide:
- **ID** and **Title**
- **Priority**
- **Goal**
- **Target** (URL or API endpoint)
- **Preconditions / test data**
- **Steps** — numbered, short imperative phrases; each becomes a `test.step()` name
- **Acceptance criteria** — numbered, observable outcomes; each becomes an `expect()`
- **Source** — the requirement it maps to, or "exploratory"
- **Automation notes** (stable locator, API setup, cleanup, dependencies; or why it should stay manual)

Then list **Open questions** and **Assumptions** separately.

## Stop before automating
If there are open questions, or acceptance criteria based on assumptions, stop and get answers from the user before any test is written. Never turn an assumption into an assertion.

## Automation selection
Recommend automation when a scenario is repeatable, stable, valuable for regression, and has an observable result. Flag scenarios that are better suited to exploratory, usability, visual, or one-off testing.

Never invent business rules or expected results. Mark missing information as a question or assumption.
