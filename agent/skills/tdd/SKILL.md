---
name: tdd
description: "Develop new behavior test-first in small red-green-clean slices. Use when the user explicitly asks for TDD, test-first implementation, red-green-refactor, or a feature driven by failing behavioral tests."
license: "See UPSTREAM-LICENSE"
---

# Test-Driven Development

Build one observable behavior at a time. Each slice must prove that its test can detect the missing behavior before production code makes it pass.

For a reported bug or performance regression, start with the `diagnose` skill; its reproduction and regression-test workflow owns diagnosis. Use this skill for feature development or when the user explicitly requests TDD. Use `improve-code` after a completed slice when broader simplification or architecture work is warranted.

## Orient first

Before writing a test:

1. Read relevant `CONTEXT.md`, ADRs, architecture guidance, and repository instructions.
2. Inspect nearby tests to learn the framework, naming, placement, fixture, and assertion conventions.
3. Find the narrowest existing command that runs the relevant tests.
4. Run the existing relevant tests when practical so pre-existing failures are distinguishable from your work.

Do not introduce a new test framework, helper layer, or test directory when the repository already has a suitable convention.

## Choose the behavior and seam

A **seam** is a stable interface through which a caller can exercise and observe behavior. It may be an application endpoint, CLI, component, service, or the public interface of a module; it does not need to be the system's outermost boundary.

For each slice:

1. State the single caller-visible behavior being added.
2. Identify the lowest stable seam that captures the real behavior and survives internal refactoring.
3. Infer the seam from the code, existing tests, and project vocabulary. Ask the user only when the choice is materially ambiguous, costly, or changes the promised behavior.

Avoid shallow seams that cannot reproduce the real call pattern and overly broad end-to-end seams when a stable lower boundary proves the same behavior.

## The red-green-clean loop

### 1. Red

- Write one test for one behavior or one reason to fail. Multiple assertions are fine when they jointly specify that behavior.
- Exercise the chosen seam through the interface a real caller uses.
- Derive expected values from a specification, worked example, invariant, or known literal—not by repeating the production algorithm in the test.
- Run the narrow test and observe it fail.
- Confirm it fails because the behavior is missing, not because of a syntax error, broken fixture, wrong import, or environment problem.

If the test passes before implementation, it has not demonstrated sensitivity to the new behavior. Correct the test or establish that the behavior already exists.

### 2. Green

- Write only enough production code to satisfy the failing behavior.
- Do not add speculative options, abstractions, error cases, or APIs for future tests.
- Run the narrow test until it passes.
- Keep unrelated tests and production behavior unchanged.

### 3. Clean

- While tests remain green, make only small behavior-preserving cleanups revealed by the slice: clearer names, obvious duplication removal, or simpler local control flow.
- Re-run the narrow test after cleanup.
- Defer broad refactors, new architecture, and unrelated cleanup. Apply `improve-code` after the feature slice if deeper work is justified.

### 4. Repeat vertically

Let each completed slice inform the next one. Do not write every imagined test first and then implement them in a batch. Prefer tracer bullets that incrementally establish usable behavior.

## Test quality rules

- Test observable behavior, not private methods or incidental collaborator calls.
- Prefer tests that survive internal refactoring while still failing when behavior changes.
- Give each test one behavior and one clear reason to fail; do not enforce an arbitrary one-assertion limit.
- Keep tests deterministic by controlling time, randomness, filesystem state, and network boundaries where needed.
- Prefer explicit examples over snapshots unless the serialized output is itself a stable contract.
- Keep setup small enough that the behavior remains visible.

See [references/test-quality.md](references/test-quality.md) for examples and anti-patterns.

## Test doubles

Prefer real owned modules when they are fast and deterministic. Introduce fakes, stubs, or mocks at explicit boundaries such as external APIs, time, randomness, or expensive infrastructure—not merely to isolate every class.

An owned adapter may be replaced through its stable interface when the test is focused on the caller. Back that boundary with contract tests when drift between the double and real adapter would be consequential. Assert interactions only when the interaction is part of the observable contract, such as avoiding a duplicate charge.

See [references/test-doubles.md](references/test-doubles.md) for detailed guidance.

## Completion

Before declaring the TDD task complete:

- [ ] Every added behavior was first observed failing for the intended reason.
- [ ] Each narrow test passes after its implementation and cleanup.
- [ ] Relevant broader tests pass.
- [ ] Type, lint, or build checks required by the changed area pass.
- [ ] Tests use repository conventions and stable seams.
- [ ] The final report distinguishes observed validation from assumptions.

