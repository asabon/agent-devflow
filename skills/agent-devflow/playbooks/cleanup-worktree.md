---
id: cleanup-worktree
title: Cleanup Worktree
phase: extract
lifecycle: hardened
kind: work
terminal: true
irreversible:
  - ${pr_merge}
  - ${wt_cmd}
---

# Cleanup Worktree

## Purpose

Confirm final merge approval with the user, merge the approved PR if not yet merged, and remove the finished session `git worktree`.

## Parameters

- Timebox: none
- Merge prerequisite: PR has `ai: approved` (or explicit user override) and CI checks are green

## Steps

1. Run `${pr_view}` to confirm PR merge state (`OPEN` vs `MERGED`), review labels (`ai: approved`), and CI check status.
2. [human-gate] Present the PR URL, label/CI status, and worktree path to the user and ask for explicit approval to merge (if open) and clean up the worktree.
3. [irreversible] If the PR is still open, run `${pr_merge}` to merge it into `${base_branch}`.
4. [irreversible] Run `${wt_cmd} cleanup -Branch "<branch>"` (or `${wt_cmd} cleanup -Merged`) to remove the session worktree and local topic branch.
5. Return to the main tree on `${base_branch}` and pull latest changes (`git pull`).

## Done when

- `${pr_view}` confirms the PR is `MERGED` and `${wt_cmd} list` confirms the session worktree is removed.

## Reply with

- Merged PR URL, confirmation that the worktree was cleaned up, and current main tree status.
