---
id: implement-issue
title: Implement Issue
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
    when: implementation and new tests are complete and all checks pass
    on: pass
  - to: bug-fix
    when: a check fails due to an unexpected defect or regression outside the Issue scope
    on: fail
  - to: end
    when: blocked on an external dependency or paused mid-session with handoff state recorded
---

# Implement Issue

## Purpose

Read the target GitHub Issue, automatically isolate the session in a dedicated `git worktree` via `agent-worktree`, implement the change, and write and run tests until all checks pass.

## Parameters

- Timebox: none
- Isolation: automatic session worktree via `${wt_cmd}` (never edit `${base_branch}` directly)

## Steps

1. Run `${issue_view}` on the target Issue to load requirements, acceptance criteria, and constraints.
2. Check for an existing session worktree with `${wt_cmd} current --session-id "<conversation-id>"` (or `${wt_cmd} list` when no session ID is available); if none exists, create one automatically without asking using `${wt_cmd} create --branch "<type>/<number>-<slug>" --session-id "<conversation-id>"` (omitting `--session-id` if unavailable; e.g. `feat/12-user-auth`, unless project conventions override it; fall back to `git worktree add` if `wt.mjs` / `wt.ps1` is unavailable), following [Isolate every implementation session](../principles.md#isolate-every-implementation-session).
3. Move all file operations and command executions into the returned worktree directory.
4. Plan the minimal implementation diff covering every acceptance criterion and implement the changes inside `${code}`.
5. Add or update unit and integration tests covering the new behavior and edge cases (`test-after`).
6. Run `${test}`, `${lint}`, and `${typecheck}` in the worktree and fix any failures before proceeding, following [Prove it works on the real artifact](../principles.md#prove-it-works-on-the-real-artifact).
7. Stage and commit the verified changes in the worktree branch with a clear commit message referencing the Issue.

## Done when

- Worktree is active and isolated from `${base_branch}`, changes are committed, and observed outputs of `${test}`, `${lint}`, and `${typecheck}` all exit 0.

## Reply with

- Worktree path and branch, Issue reference, observed check outputs, and transition to `local-review`.
