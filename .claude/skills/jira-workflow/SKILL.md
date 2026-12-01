---
name: jira-workflow
description: Jira-driven test creation for project KAN. Use when the user says "pick up KAN-X" or otherwise asks to automate a Jira task. Fetches the task, moves its status, and records the result in Jira. Do not use for tests that are not tied to a Jira task.
---

# Jira workflow (project KAN)

Jira is only an input source and a status tracker. The test itself is created with the `automate-test` skill (write, debug, review, fix) and the `playwright` skill.

## Jira commands
All Jira access goes through the CLI in `src/jira-cli.ts`, which wraps `src/jira.ts`. Credentials come from `.env`; never print or hardcode them. Do not write ad-hoc scripts.

```
npm run jira -- list KAN                          # issues in "To Do"
npm run jira -- get KAN-X                         # description as plain text
npm run jira -- move KAN-X "In Progress"          # run a transition by name
npm run jira -- move KAN-X Done --test <file>     # re-runs the test; refuses if it fails
npm run jira -- note KAN-X "<text>"               # append a paragraph to the description
```

## Steps for "pick up KAN-X"
1. Fetch the task with `npm run jira -- get KAN-X`.
2. Read the description and extract the test steps and acceptance criteria. If either is missing or ambiguous, ask the user instead of inventing them.
3. Move the task to "In Progress" with `npm run jira -- move KAN-X "In Progress"` before starting any work.
4. Create the test with the `automate-test` skill, using that input:
   - Each Jira step becomes one `test.step()` with a matching name.
   - Each acceptance criterion becomes an `expect()` assertion.
5. If the test fails, fix it before touching Jira again.
6. Only after the test passes (you actually ran it and saw it pass):
   - Append `✅ Automation test created: <filename>` with `npm run jira -- note`.
   - Move the task to "Done" with `npm run jira -- move KAN-X Done --test <filename>`. The CLI re-runs the test and refuses to move the task if it fails.

## Rules
- Project key is `KAN`.
- Always move to "In Progress" before starting work.
- Move to "Done" only after the test passes.
- Never overwrite existing description content; only append.
- If the test cannot be made to pass, leave the task In Progress, do not append the note, and report why.
- If a transition name is not found, `moveTask` lists the available ones; use that list instead of guessing.
