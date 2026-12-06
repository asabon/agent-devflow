---
id: create-pr
title: Create PR
phase: extract
lifecycle: hardened
kind: work
exits:
  - to: address-review
    when: PR is created and GitHub Actions CodeRabbit review has finished with ai: changes-requested
  - to: cleanup-worktree
    when: PR already has ai: approved label and is ready for merge confirmation
  - to: end
    when: PR is created and waiting for CodeRabbit review (ai: not-reviewed or ai: skipped) with worktree preserved
---

# Create PR

## Purpose

Push the locally reviewed worktree branch, open a GitHub PR via `agent-worktree`, and inspect the GitHub Actions CodeRabbit review labels while preserving the worktree.

## Parameters

- Timebox: none
- Keep worktree: true (preserve the session worktree after PR creation for review follow-ups)

## Steps

1. Verify the worktree has a clean working tree (`git status`) and is up to date with `${base_branch}` if needed.
2. Run `${wt_cmd} pr -Title "<PR title>" -Body "<summary, Issue link, local review & test evidence>"` (or `git push` + `gh pr create` if `wt.ps1` is unavailable).
3. Inspect the created PR and its labels using `${pr_view}` to see the GitHub Actions CodeRabbit status.
4. Interpret the PR labels:
   - `ai: not-reviewed` or `ai: skipped`: CodeRabbit review is pending or skipped; keep the worktree and pause here (`end`).
   - `ai: changes-requested`: proceed to `address-review`.
   - `ai: approved`: proceed to `cleanup-worktree` for merge confirmation.

## Done when

- PR URL is recorded, worktree remains intact on disk, and current CodeRabbit PR label state is observed via `${pr_view}`.

## Reply with

- PR URL, worktree path (preserved), observed PR label (`ai: not-reviewed` / `ai: skipped` / `ai: changes-requested` / `ai: approved`), and next state.
