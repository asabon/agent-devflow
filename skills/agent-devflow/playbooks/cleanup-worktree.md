---
id: cleanup-worktree
title: Cleanup Worktree
phase: extract
lifecycle: hardened
kind: work
terminal: true
irreversible:
  - ${wt_cmd}
---

# Cleanup Worktree

## Purpose

Wait for the user to merge the approved PR themselves, verify the PR is `MERGED`, and remove the finished session `git worktree` and local branch.

## Parameters

- Timebox: none
- Merge owner: user only (the agent never merges PRs)

## Steps

1. Run `${pr_view}` to inspect the PR merge state (`OPEN` vs `MERGED`), CI check status, and—when `${coderabbit_review}` is `true`—review labels (`ai: approved`).
2. [human-gate] If the PR is still `OPEN`, report the PR URL and review/CI status (including `ai: approved` when `${coderabbit_review}` is `true`) to the user, ask them to merge it themselves and notify when done (never merge the PR from the agent); if already `MERGED`, confirm cleanup with the user.
3. Re-run `${pr_view}` to verify the PR state is `MERGED` before deleting any local worktree or branch.
4. [irreversible] Run `${wt_cmd} cleanup --branch "<branch>"` to remove the session worktree and local topic branch (prefer `--branch` over `--merged` so Squash/Rebase-merged PRs are always cleaned up).
5. Return to the main tree on `${base_branch}` and pull latest changes (`git pull`).

## Done when

- `${pr_view}` confirms the PR is `MERGED` and `${wt_cmd} list` confirms the session worktree is removed.

## Reply with

- Merged PR URL, confirmation that the worktree and branch were cleaned up, and current main tree status.
