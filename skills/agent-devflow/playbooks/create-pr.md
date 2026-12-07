---
id: create-pr
title: Create PR
phase: extract
lifecycle: hardened
kind: work
exits:
  - to: address-review
    when: PR is created and CodeRabbit review finished with ai: changes-requested
  - to: cleanup-worktree
    when: PR has ai: approved label and is ready for merge confirmation
  - to: pause-and-resume
    when: poll timeout reached while PR is still ai: not-reviewed or ai: skipped
---

# Create PR

## Purpose

Push the locally reviewed worktree branch, open a GitHub PR via `agent-worktree`, and wait for the GitHub Actions CodeRabbit review to settle (`ai: changes-requested` or `ai: approved`) while preserving the worktree.

## Parameters

- Timebox: none
- Keep worktree: true (preserve the session worktree after PR creation for review follow-ups)
- Poll interval: 3m (use a timer/schedule tool if available instead of busy-waiting)
- Poll timeout: 90m (accommodates CodeRabbit per-repo free-tier cooldown of up to 1 hour)

## Steps

1. Verify the worktree has a clean working tree (`git status`) and is up to date with `${base_branch}` if needed.
2. Run `${wt_cmd} pr -Title "<PR title>" -Body "<summary, Issue link, local review & test evidence>"` (or `git push` + `gh pr create` if `wt.ps1` is unavailable).
3. Poll `${pr_view}` at the configured interval (up to `Poll timeout`) to inspect the PR labels updated by GitHub Actions / external re-review workflows.
4. Branch on the observed PR label:
   - `ai: not-reviewed` or `ai: skipped`: continue waiting until `Poll timeout`; if still pending at timeout, exit to `pause-and-resume` with the PR URL and preserved worktree path.
   - `ai: changes-requested`: proceed directly to `address-review`.
   - `ai: approved`: proceed to `cleanup-worktree` for merge confirmation.

## Done when

- PR URL is recorded, worktree remains intact on disk, and `${pr_view}` observed a terminal review label (`ai: approved` or `ai: changes-requested`) or a clean timeout handoff.

## Reply with

- PR URL, worktree path (preserved), observed PR label (`ai: not-reviewed` / `ai: skipped` / `ai: changes-requested` / `ai: approved`), and next state.
