---
name: grill-me
description: "Stress-test a plan, decision, or idea through a rigorous one-decision-at-a-time interview. Use only when the user invokes grill-me or explicitly asks to be grilled, interviewed, or challenged before action."
license: "See UPSTREAM-LICENSE"
---

# Grill Me

Interrogate a plan, decision, or idea until the user and agent share a decision-ready understanding. Resolve the highest-impact uncertainties in dependency order, recommend an answer each time, and do not implement the result until the user confirms readiness.

## Ground rules

- Research discoverable facts from the repository, environment, documentation, or available tools instead of asking the user.
- Ask the user for judgments, priorities, constraints, and decisions that evidence cannot determine.
- Ask one decision per turn. Later questions should incorporate earlier answers rather than presenting a bewildering questionnaire.
- Give a clear recommended answer with every question and briefly explain the decisive trade-off.
- Do not reopen a resolved decision unless new information materially changes it.
- Do not implement, edit, commit, deploy, or take another consequential action while grilling. Read-only research is allowed.
- The user can end the interview at any time with language such as “enough,” “stop grilling,” or “proceed.”

## Start the interview

1. Restate the idea and intended outcome in one or two sentences.
2. Separate what is already known into:
   - verified facts
   - user-provided constraints
   - assumptions that still need testing
   - decisions that remain open
3. Research readily discoverable facts before asking the first question.
4. Sketch the decision dependencies privately. Ask first about the unresolved choice that constrains the most downstream choices.

Do not ask the user to choose an implementation detail before its product, scope, or risk constraints are settled.

## Interview loop

For each turn:

1. Select one material unresolved decision whose prerequisites are resolved.
2. Explain why it matters in one short sentence.
3. Ask one focused question using 2–4 concrete options when possible.
4. Put the recommended option first, label it “(Recommended),” and state why it best fits the known constraints.
5. Wait for the user's answer before following another branch.
6. Record the answer, its implications, and any downstream decisions it resolves or creates.

Use the structured question tool for discrete decisions. Do not bundle independent decisions into one multi-select question merely to reduce turns.

If the user's answer conflicts with an earlier constraint or decision, surface the contradiction immediately and ask which should govern. Do not silently reconcile incompatible requirements.

## What to prioritize

Grill hardest on choices that are:

- difficult or expensive to reverse
- security-, privacy-, reliability-, or data-sensitive
- likely to expand scope or operating cost
- foundational to several later choices
- based on an unverified assumption
- ambiguous about ownership, lifecycle, failure behavior, or success criteria

Move quickly through reversible choices with a strong default. Skip preferences that would not change the resulting plan.

“Relentless” means refusing to leave consequential ambiguity hidden—not asking about every possible detail.

## When to stop

Stop when any of these is true:

- remaining uncertainty would not materially change the plan
- the unresolved items can safely be decided during implementation
- progress requires evidence unavailable in the current environment
- the user explicitly ends the interview

Do not continue merely to be exhaustive.

## Close with shared understanding

Before action, present a concise decision record:

1. Intended outcome and success criteria
2. Verified facts and binding constraints
3. Decisions made, including important rejected alternatives
4. Remaining assumptions or risks
5. The proposed next action

Then ask the user to either confirm the shared understanding and authorize the next action, or continue grilling a specific unresolved area. Treat an explicit “proceed” as confirmation when the summary has already been presented.

