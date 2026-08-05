---
name: diagnose
description: "Diagnose hard, unclear, recurring, flaky, production-only, or performance bugs with a reproducible feedback loop and evidence-driven probes. Use when the cause is uncertain, an initial fix failed, or the failure is costly to reproduce; skip for obvious deterministic fixes."
---

# Diagnose

Use this workflow only when ordinary reproduce-fix-verify work is insufficient.

## 1. Build the feedback loop

Create the fastest agent-runnable signal that demonstrates the user's exact symptom. Prefer, in order: a focused failing test, CLI or HTTP invocation, trace replay, small harness, headless-browser check, fuzz loop, or old-versus-new differential run.

Improve the loop before debugging with it:

- make the assertion specific to the reported failure;
- minimise setup and unrelated initialization;
- control time, randomness, filesystem, and network where practical;
- for flaky bugs, loop or stress the trigger until the reproduction rate is useful.

If the environment cannot be reproduced locally, use captured CI/production evidence as the signal. Ask for access, a HAR/log/core dump, or permission for temporary instrumentation when the available evidence cannot distinguish causes.

## 2. Narrow the cause

When the cause is not already established, rank **2–4 falsifiable hypotheses**. For each, state the observation that would support or reject it. Do not add hypotheses merely to reach a quota.

Test the cheapest discriminating prediction first. Change one variable at a time. Prefer debugger or profiler evidence, then targeted boundary logs. Tag temporary logs with a unique marker such as `[DEBUG-a4f2]` so cleanup is mechanical.

For performance regressions, establish a baseline measurement before changing code. Profile or bisect rather than inferring performance from logs.

## 3. Fix the demonstrated cause

Minimise the reproducer enough to expose the causal behavior without replacing it with a different bug. Before the fix, convert it into a failing regression test when a stable seam can exercise the real call pattern. A shallow test that cannot reproduce the original chain is not evidence.

Apply the smallest fix that satisfies the evidence. If the first fix fails the original loop, return to the hypotheses rather than widening the patch or relaxing the assertion.

## 4. Close the loop

Before declaring completion:

- rerun the original, unminimised scenario;
- run the regression test and relevant broader checks;
- remove tagged instrumentation and throwaway harnesses;
- state the confirmed cause and distinguish observed evidence from assumptions.

If no stable regression seam exists, report that limitation. Recommend architectural follow-up through `improve-code` only after the immediate bug is resolved.
