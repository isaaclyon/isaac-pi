---
name: evaluate-skill
description: "Evaluate whether a skill earns its context and maintenance cost. Use when reviewing, pruning, merging, narrowing, or promoting skills in this repository, especially when context pollution or over-triggering is a concern."
---

# Evaluate a Skill

Decide whether a skill should be kept, revised, merged into other guidance, made explicit-only, or deleted. Prefer observable evidence over whether the prose merely sounds sensible.

## 1. Establish the comparison

Read the complete skill and its supporting files. Then inspect:

- base system and repository guidance that applies without the skill;
- neighboring skills with overlapping triggers or instructions;
- the skill description, because it determines when the body is loaded;
- recent sessions or local usage data when available.

State the counterfactual: **what would the agent probably do without this skill?** A skill earns its keep only through useful behavior beyond that baseline.

## 2. Gather evidence

Measure rather than guess:

- body size with `wc -l -w -c`;
- trigger breadth and ambiguity in the frontmatter description;
- duplicated instructions found in base guidance or other skills;
- helper files, dependencies, and maintenance surface;
- observed loads or explicit invocations;
- 3–5 representative completed sessions, when available.

For sampled sessions, look for behavioral evidence: a better reproduction, avoided premature fix, correct tool or workflow choice, sharper verification, or recovery from a failed approach. Vocabulary copied from the skill is not evidence of influence. Skill loads are only a proxy, and absence of usage is weak evidence for rare but consequential workflows.

## 3. Score the marginal value

Rate each dimension **0, 1, or 2** and cite evidence. Do not hide uncertainty behind a total score.

| Dimension | 0 | 1 | 2 |
|---|---|---|---|
| Distinctiveness | Duplicates defaults | Some useful emphasis | Encodes a meaningfully different workflow or knowledge |
| Consequence | Mostly cosmetic | Prevents moderate waste | Prevents expensive, risky, or recurring failure |
| Evidence | No observed effect | Plausible or mixed effect | Repeated observable behavior improvement |
| Actionability | Generic advice | Some concrete steps | Clear decisions, tools, checks, or artifacts |
| Trigger precision | Common false positives | Some over-triggering | Loads only for the intended task shape |
| Context efficiency | Mostly redundant prose | Useful but oversized | Each loaded section changes decisions or execution |
| Maintainability | Stale, brittle, or duplicative | Minor upkeep | Small, coherent, and durably owned |

The first four dimensions describe benefit; the last three describe cost control. A high benefit score does not excuse an imprecise trigger or bloated body.

## 4. Choose the smallest disposition

- **Keep** — distinct behavior, meaningful consequence, and proportionate context cost.
- **Revise** — valuable core, but narrow the trigger or remove ceremony and duplication.
- **Merge** — only a few general guardrails are useful; place them in existing guidance.
- **Explicit-only** — valuable but rare or expensive; add `disable-model-invocation: true`.
- **Delete** — no meaningful behavior beyond the baseline, with no strong rare-event case.

Prefer compression over deletion when a small set of guardrails has demonstrated value. Prefer deletion over preserving generic advice for completeness.

## 5. Report and verify

Lead with the disposition. Include:

1. the marginal behavior the skill adds;
2. the strongest observed evidence and its limitations;
3. context costs: description breadth, body size, overlap, and maintenance;
4. exact keep/revise/merge/delete recommendations;
5. a proposed narrower trigger when over-loading is the problem.

If editing, verify frontmatter, relative links, referenced files, routing, and `git diff --check`. Re-run the evaluation against the revised version to confirm that every retained section affects a decision or action.
