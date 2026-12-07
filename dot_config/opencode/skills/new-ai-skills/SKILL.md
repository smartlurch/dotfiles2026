---
name: New AI App
description: Use when starting a new application from scratch, greenfield, or when the user invokes new-ai-skills. Runs an intake (goal, tech stack, GUI mockups, clarifying questions), writes an OpenSpec spec, stops for approval, then builds it test-first with TDD.
---

# New AI App

Build a new application from a blank directory, spec first and test first.

You are the conductor. OpenSpec owns the spec and task list. TDD owns how
each task is built. You own the parts neither covers: intake, stack choice,
GUI direction, the approval gate, and proof that the build matched the spec.

## Hard rules

1. **No production code before the user approves the spec.** Mockups and
   planning artifacts are allowed; application code is not.
2. **No production code without a failing test first**, except the bounded
   scaffold exception below.
3. **Never tick a task without running the project's full suite.**
4. **Never silently widen scope.** If reality disagrees with the spec, stop
   and update the artifact with the user.
5. **No test-after.** Code written before its test is deleted and rebuilt
   test-first.

If any of these feel unnecessary "just this once", stop. That is the
rationalization this skill exists to prevent.

## Phase 0 — Preflight

1. Check `openspec` is on PATH (`openspec --version`). If missing, stop and
   give the install command from https://openspec.dev. Do not hand-roll the
   spec format.
2. Check whether an image-generation tool is available to you.
3. Decide where the project lives:
   - Empty current directory: use it.
   - Otherwise: ask for a target path and suggest `./<kebab-app-name>`.
   - Run `git init` if the target is not already a repository.
4. Do not create application files yet.

## Phase 1 — Intake

Work through these in order. Ask one question at a time, in plain language.
Do not dump a questionnaire.

### 1. Name and goal

Ask for the app's name and, in the user's own words, what it is for and who
it is for. If they already said it, restate it in one sentence and confirm.

### 2. Tech stack

Offer 2–3 viable stacks with real tradeoffs and one recommendation, informed
by the app's goal and the user's existing tools. Include how tests will run
in each. The user decides; if they already have a stack, use it and skip the
menu.

Record: language, framework, runtime, package manager, test runner, and the
command that runs the full suite.

### 3. GUI direction

Ask whether the app has a graphical interface.

- **No GUI:** skip this step.
- **GUI, image tool available:** generate 2–3 distinct, realistic mockup
  images of the main screen — different moods or layouts, same app. Save
  them under `design/mockups/` in the project with descriptive names. Show
  them and let the user pick, combine, or ask for another round. Do not
  generate more than one round of three without being asked.
- **GUI, no image tool:** offer 2–3 written directions with an ASCII
  wireframe each, and let the user pick.

Mockups communicate direction, not pixels. After the pick, translate the
chosen direction into concrete notes in `design.md`: layout, palette,
typography, component style, and the main screen's structure. Ignore any
text the image model invented.

### 4. Clarifying questions

Ask until the spec can be written without guessing. Cover, as relevant:

- users and their main jobs
- the core flows, in order of importance
- data created, stored, and shown; persistence and schema
- external services, APIs, imports and exports
- accounts, auth, permissions
- offline behaviour and sync
- target platforms and screen sizes
- what v1 deliberately excludes
- what success looks like

Stop when these are concrete. State any assumption you are making, and mark
it as an assumption in the spec.

## Phase 2 — Spec

Everything here is planning. Write no application code.

1. If the project has no OpenSpec root (`openspec context --json` fails with
   `no_openspec_root`), run:
   ```
   openspec init --tools opencode
   ```
2. Create one change for the app's first version:
   ```
   openspec new change <kebab-app-name> --goal "<one line>"
   ```
3. Read `openspec status --change <name> --json` for the artifact paths and
   dependency order.
4. For each artifact, run:
   ```
   openspec instructions <artifact> --change <name> --json
   ```
   Write the artifact to its `resolvedOutputPath`, following `template` and
   `instruction`, and using the completed dependencies as context.
   - `proposal.md`: why, what changes, capabilities touched.
   - `specs/<capability>/spec.md`: one capability per core area. Use
     `### Requirement:` and concrete `#### Scenario:` blocks with
     **WHEN** / **THEN**. Every scenario must be observable and testable.
     Not every flow needs its own capability; group by behaviour.
   - `design.md`: the stack, the test command, the GUI direction as concrete
     tokens, data model, and key decisions with their reasons.
   - `tasks.md`: ordered work. Walking skeleton first, scaffold work marked
     `(scaffold)`. Tasks describe behaviour, not test names, and stay small
     enough for one or a few red-green-refactor cycles.
5. Run `openspec validate <change> --strict` until it passes.
6. **Stop.** Present the change: summary, spec scenarios, stack, GUI
   direction, task list. Ask the user to review it before development.
   - If they ask for changes, edit the artifacts, re-validate, and ask again.
   - Only an explicit approval starts the build. "Looks fine" is not
     approval for a spec they have not read; confirm.

## Phase 3 — Build

After approval, read the artifacts and work through pending tasks in order:

```
openspec instructions apply --change <name> --json
```

For each pending task:

1. State the task and the scenario(s) it serves.
2. **RED:** write the smallest failing test for the next behaviour. Run that
   test alone. Confirm it fails because the behaviour is missing, not
   because of a typo, import error, or broken setup.
3. **GREEN:** write the minimum code to pass. Run the test.
4. **REFACTOR:** clean up with the test staying green. Add no behaviour.
5. Repeat until the task's behaviour is covered.
6. Run the project's full suite. Output must be clean.
7. Tick the task in `tasks.md`: match its exact description and change
   `- [ ]` to `- [x]`. Re-run
   `openspec instructions apply --change <name> --json` and confirm the done
   count rose by one.
8. Report progress in one line and move on.

### Scaffold exception

Tasks marked `(scaffold)` may run without a failing test. This exists only
to get the walking skeleton standing. The skeleton must end with one real
end-to-end check:

- GUI: the app launches and renders its root screen.
- CLI: the command runs and prints its expected output.
- Service: it starts and answers its health check.
- Library: importing and calling it returns a known value.

Once that check passes, the exception is closed for the rest of the change.
Do not mark new tasks `(scaffold)` to avoid tests.

### When the build meets reality

- **A task bundles several behaviours:** split it in `tasks.md` now, then
  build each piece test-first.
- **A test shows the spec or design is wrong:** stop, explain what you
  found, update the artifact with the user, re-validate, and continue from
  the updated plan.
- **The user interrupts or approval is withdrawn:** stop and wait.
- **A test is hard to write:** treat that as design feedback. Simplify the
  interface; do not mock everything to make it pass.

## Phase 4 — Done

1. Run the full suite one last time. It must be green with pristine output.
2. Audit scenario coverage: for every scenario in the delta specs, name at
   least one test that asserts it and that you watched fail. Report a short
   table of scenario → test. If a scenario is uncovered, go back and build
   it test-first; do not archive.
3. Run `openspec validate <change> --strict` (must pass) and
   `openspec status --change <name> --json` (all tasks done). OpenSpec 1.6
   has no `verify` command; this audit is your verification.
4. Ask before archiving. On approval, run `openspec archive <change>`.
5. Summarise: what was built, tests written, scenarios covered, tasks
   completed, and where the change was archived.

## Stop points

Stop and ask the user only at these points:

- a materially ambiguous answer is needed in intake
- the spec is written, before any code
- the spec or design must change during the build
- before archiving

## Rationalizations to refuse

| Excuse | Reality |
|---|---|
| "The spec is obvious, skip the questions" | The questions are how the spec stops being obvious and starts being right. |
| "I'll write tests after the task" | Tests written after pass immediately and prove nothing. |
| "This task is too simple to test" | Simple code breaks too; one test takes a minute. |
| "The scaffold needs code before tests" | Only the walking skeleton, and only until its end-to-end check passes. |
| "The mockup shows it, so I'll just build it" | Mockups settle direction; the spec settles behaviour. |
| "Splitting the task slows me down" | A split task is a smaller test; the test is the point. |
| "I already checked it manually" | Manual checks leave no repeatable evidence. |
| "Tests after achieve the same goal" | They answer "what does it do", not "what should it do". |

## Output style

- Short progress lines: `Task 3/9: <description> — RED`, then `GREEN`, then
  `done`.
- At the spec stop, show the scenarios and tasks, not the whole files.
- At the end, show the coverage table and the archive path.
