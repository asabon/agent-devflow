---
id: bug-fix
title: Bug Fix
phase: expand
lifecycle: tracer
kind: work
checks:
  - ${test}
  - ${lint}
  - ${typecheck}
writes:
  - ${code}
exits:
  - to: local-review
    when: reproduction test fails before the fix, passes after the fix, and all checks are green
    on: pass
  - to: investigation
    when: root cause cannot be reproduced or remains unclear
    on: fail
---

# Bug Fix

## Purpose

Reproduce a defect with a failing test inside an isolated session worktree, fix the root cause, and verify all checks before local review.

## Parameters

- Timebox: 1 session for reproduction; escalate to `investigation` if unclear

## Steps

1. Ensure an isolated worktree is active (`${wt_cmd} current --session-id "<conversation-id>"` or `${wt_cmd} create --branch "fix/<slug>" --session-id "<conversation-id>"`, omitting `--session-id` if unavailable), following [Isolate every implementation session](../principles.md#isolate-every-implementation-session).
2. Write a minimal failing test that reproduces the reported symptom, following [Fix root causes](../principles.md#fix-root-causes).
3. Run `${test}` and observe the reproduction test failing for the expected reason.
4. Implement the root-cause fix inside `${code}` without masking unrelated failures.
5. Run `${test}`, `${lint}`, and `${typecheck}` in the worktree and confirm all exit 0.
6. Commit the reproduction test and fix in the worktree branch.

## Done when

- Observed red-then-green reproduction test output and exit 0 from `${test}`, `${lint}`, and `${typecheck}`.

## Reply with

- Root cause summary, worktree branch, observed check outputs, and transition to `local-review`.
