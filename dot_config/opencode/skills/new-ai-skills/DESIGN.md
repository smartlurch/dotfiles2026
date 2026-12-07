# `new-ai-skills` — a greenfield skill that merges OpenSpec and TDD

Date: 2026-11-07
Status: design, awaiting approval

## Intent

Starting an app from scratch is the moment spec-driven development and TDD
matter most, and the moment neither tool covers on its own. OpenSpec starts
at "propose a change"; Superpowers' TDD starts at "write a failing test".
Before either can begin there is an app to name, a stack to choose, a look
to settle, and questions to answer. After the spec exists, the code still
has to be built test-first, task by task.

This skill is the conductor for that whole run: intake, stack, GUI
direction, clarifying questions, OpenSpec spec, your approval, TDD build,
verification, archive.

It is a personal global skill, not a fork of either tool. It drives the
installed `openspec` CLI (1.6+) and applies the Superpowers TDD rules.

## What you decided

- Invoke the skill, describe the app's goal.
- Discuss and choose the tech stack together.
- If the app has a GUI, see generated mockup images and pick a direction.
- Answer clarifying questions until the spec is concrete.
- OpenSpec creates the change artifacts; the skill stops for your review.
- On explicit approval, the build starts test-first.
- Test names are **not** forced into `tasks.md` at spec time; that is left to
  build time.
- One skill, living in `~/.config/opencode/skills/`.

## Goals

- No production code before you approve the spec.
- Every task is built as one or more red-green-refactor cycles.
- Every spec scenario ends with at least one test that was watched failing.
- Greenfield bootstrap (scaffold, CI, framework wiring) has one explicit,
  bounded exception, not a permanent loophole.
- Stack-agnostic: the agent detects or asks for the stack's test command
  and uses real behavior tests, not mocks.
- Use OpenSpec's own CLI contract and templates instead of reimplementing
  them.
- Stop and ask whenever the spec or design no longer matches reality.

## Non-goals

- Forking, patching or vendoring OpenSpec or Superpowers.
- Replacing `/opsx:propose`, `/opsx:verify` or `/opsx:archive`; the skill
  calls the CLI those workflows call.
- Feature work on an existing codebase (that stays the normal OpenSpec
  change flow; this skill may be extended later).
- Deployment, hosting, app-store submission, analytics setup.
- Writing a separate test-evidence ledger file.
- Supporting every possible harness; image generation is optional.

## Anti-goals

- A waterfall spec that is never revised once coding starts.
- Mockup images treated as pixel-perfect specifications.
- Scaffold tasks quietly exempt from tests forever.
- Ticking a checkbox because code exists, not because a failing test passed.
- Silently widening scope to make a design fit.

## Constraints

- OpenCode skill: `SKILL.md` with `name` and `description` frontmatter in
  `~/.config/opencode/skills/new-ai-skills/`.
- `openspec` CLI must exist; stop with the install command if it does not.
- OpenSpec project setup uses `openspec init --tools opencode` in the new
  project directory.
- One OpenSpec change represents the app's first version. Later features
  are new changes, not a second app-sized spec.
- Generated mockups live under `design/mockups/` in the new project; the
  chosen direction is translated into concrete tokens in `design.md`.

## Flow

### Phase 0 — Preflight

Confirm `openspec` is on PATH, whether an image-generation tool is
available in the harness, and where the project will live. If the current
directory is empty, use it. Otherwise ask for a target path and propose
`./<kebab-app-name>`. Initialise git there if it is not already a repo. Do
not write project code.

### Phase 1 — Intake

1. Ask for the app's name and goal, in the user's words. One open question
   first, no option list.
2. Offer 2–3 viable tech stacks with tradeoffs and one recommendation.
   The user decides. Record the choice and the reason.
3. Ask whether the app has a GUI. If yes, generate 2–3 distinct mockup
   directions as images, save them, show them, and let the user pick or ask
   for a mix. Mockups communicate direction, not pixels. Translate the
   chosen direction into layout, palette, typography and component notes
   for `design.md`. If no image tool exists, fall back to written
   directions plus an ASCII wireframe.
4. Clarify one question at a time until these are concrete: users, core
   flows, data and persistence, integrations, auth, offline behaviour,
   target platforms, what v1 excludes, and what success looks like.
5. Stop asking once the spec can be written without guessing. Say what you
   are assuming and mark it as an assumption.

### Phase 2 — Spec

1. If the project has no OpenSpec root, run `openspec init --tools opencode`.
2. `openspec new change <kebab-app-name>`.
3. Read `openspec instructions <artifact> --change <name> --json` for each
   artifact and write to `resolvedOutputPath` using `template`. Spec-driven
   default: proposal, specs, design, tasks.
4. Specs use requirements with concrete WHEN/THEN scenarios. Every scenario
   must be observable and testable. Include the chosen stack and GUI
   direction in `design.md`.
5. Order `tasks.md` so the walking skeleton comes first. Mark scaffold tasks
   explicitly (for example, a `(scaffold)` suffix).
6. Stop. Present the artifacts and ask the user to review. Revise on
   feedback and ask again. **No code until the user explicitly approves.**

### Phase 3 — Build (TDD)

For each pending task, top to bottom:

1. Read the task and the scenario(s) it serves.
2. Write the smallest failing test for the next behaviour. Run it and
   confirm it fails because the behaviour is missing, not because of a typo
   or import error.
3. Write the minimal code to pass. Run the test.
4. Refactor with the test staying green.
5. Repeat until the task's behaviour is covered, then run the project's full
   suite and tick the task in `tasks.md`. OpenSpec 1.6 returns tasks as
   `{id, description, done}` with no file or line, so match the line by its
   exact description and flip `- [ ]` to `- [x]`. Re-run
   `openspec instructions apply --change <name> --json` and confirm the done
   count rose by one.

Rules:

- **Iron law:** no production code without a failing test first. Code
  written first is deleted and rebuilt test-first.
- **Scaffold exception:** tasks marked `(scaffold)` may run without a
  failing test, but only for the walking skeleton, and the skeleton must end
  with one real end-to-end check: a GUI app launches and renders its root
  screen; a CLI runs and prints its expected output; a service starts and
  answers its health check; a library imports and returns a known value.
  After that the exception is closed for the rest of the change.
- **Task splitting:** a task that bundles several behaviours is split
  during the build, and `tasks.md` is updated in the same step.
- **Drift:** if a test shows the spec or design is wrong, pause, update the
  artifact with the user, and only then continue.
- Report progress after each task.

### Phase 4 — Done

1. Run the full project test suite; output must be pristine.
2. Check every scenario has at least one test, and that each newly added
   test was seen failing.
3. Run `openspec validate <change>` — it must pass — and `openspec status
   --change <name> --json` to confirm every task is done. OpenSpec 1.6 has no
   `verify` subcommand, so the scenario audit in step 2 is the skill's own
   check, not a CLI one.
4. Ask before `openspec archive <change>`.
5. Summarise: tests written, scenarios covered, tasks completed, archive
   result.

## Decisions I made (check these)

- **One change for v1.** The whole first version is one OpenSpec change; the
  walking skeleton is its first tasks, not a separate change.
- **Project location.** An empty current directory is the project; otherwise
  the skill asks for a path and proposes `./<kebab-app-name>`. It runs
  `git init` if the target is not already a repository.
- **Bootstrap scope.** v1 includes only what the chosen stack needs to run
  and test: git, dependencies, the test runner, and the walking skeleton.
  CI, README, licence and lint configuration are added only if the user asks,
  and are `(scaffold)` tasks when they are.
- **Mockups are direction.** Their job is to settle mood and layout before
  spec writing; the chosen direction is translated into concrete tokens in
  `design.md` so the build does not guess.
- **Coverage evidence.** Tests are named after the behaviour they assert.
  During the build the skill states which scenario each red test serves; at
  Phase 4 it audits that mapping against the suite. No separate file.
- **Scaffold exception is bounded.** It exists only to get the walking
  skeleton standing, and closes immediately after the end-to-end check.
- **Pause on drift.** Spec or design changes during the build are edited
  and shown, never absorbed silently.
- **Fallbacks.** Missing image tool: written directions. Missing OpenSpec:
  stop with install instructions, do not hand-roll the spec format.

## Left to the builder

- Exact wording and length of `SKILL.md`.
- Which image-generation tool to call and how to phrase the fallback.
- Whether TDD rules are referenced from the Superpowers skill or restated
  in a short `references/tdd.md` inside the skill.
- How to detect the project's test command per stack.
