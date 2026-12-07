# Principles

Apply these throughout. When a principle changes a decision, name it in your reply.

## Smallest change that works

Keep every Issue and implementation scoped to the minimum diff that satisfies the acceptance criteria. Applies when refining specs in `spec-to-issue` or implementing in `implement-issue`.

## Prove it works on the real artifact

Every "Done when" requires observed command output (`${test}`, `${lint}`, `${typecheck}`, `gh` output) from the current worktree, never assumptions. Applies before taking any exit.

## Isolate every implementation session

Never edit code on `${base_branch}`; keep spec chat and read-only investigation in the main tree, and isolate every implementation in a session-bound `git worktree` via `${wt_cmd}`. Applies whenever a task modifies files.

## Exhaust local review before spending external review quota

Catch design, edge-case, security, and test gaps in an independent-context local review before pushing a PR to CodeRabbit. Applies before `create-pr` and after significant rework.

## Fix root causes

Write a failing reproduction test before fixing a defect, and verify the root cause rather than masking symptoms. Applies in `bug-fix` and when addressing `ai: changes-requested`.

## Gate the irreversible

Stop for explicit user confirmation at `[human-gate]` before creating external Issues (`${issue_create}`) or deleting worktrees (`${wt_cmd} cleanup`). Never merge PRs from the agent; wait for the user to merge and confirm. Applies whenever a step is marked `[irreversible]`.
