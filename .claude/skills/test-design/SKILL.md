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

## Output format

For each scenario provide:
- ID
- Title
- Priority
- Preconditions / test data
- Steps
- Expected result
- Automation notes (stable locator, API setup, cleanup, or dependencies)

## Automation selection
Recommend automation when a scenario is repeatable, stable, valuable for regression, and has an observable result. Flag scenarios that are better suited to exploratory, usability, visual, or one-off testing.

Never invent business rules or expected results. Mark missing information as a question or assumption.
