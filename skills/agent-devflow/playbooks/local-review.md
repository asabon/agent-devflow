---
id: local-review
title: Local AI Pre-Review
phase: expand
lifecycle: any
kind: gate
promotes: tracer->hardened
checks:
  - ${test}
  - ${lint}
  - ${typecheck}
writes:
  - ${code}
exits:
  - to: create-pr
    when: independent-context review reports zero blocking issues and all checks exit 0
    on: pass
  - to: implement-issue
    when: review uncovers structural redesign needed or checks fail
    on: fail
---

# Local AI Pre-Review

## Purpose

Exhaustively audit the worktree diff in an independent review context before opening a PR, catching design flaws, edge cases, security issues, and missing tests to minimize CodeRabbit review findings and save quota.

## Parameters

- Max review-fix iterations: 3 before escalating to `implement-issue`
- Review context: separate subagent or isolated review prompt (never only the author context)

## Steps

1. Generate the full diff against `${base_branch}` (`git diff ${base_branch}...HEAD`) and list all changed files and commit messages in the worktree.
2. Launch an independent-context review (via subagent if available, or an isolated checklist audit) checking: correctness, edge cases, error handling, security, performance, test coverage, and adherence to Issue acceptance criteria, following [Exhaust local review before spending external review quota](../principles.md#exhaust-local-review-before-spending-external-review-quota).
3. For every blocking or medium-severity finding, fix the code or tests inside `${code}` and commit the fix in the worktree.
4. Re-run `${test}`, `${lint}`, and `${typecheck}` after the final fix and confirm exit 0.
5. Re-run the independent diff check on the updated diff until zero blocking findings remain.

## Done when

- Independent review report records zero remaining blocking findings on the current HEAD commit, and `${test}`, `${lint}`, `${typecheck}` all exit 0.

## Reply with

- Findings caught and fixed locally, final HEAD SHA, observed check outputs, and promotion to `create-pr`.
