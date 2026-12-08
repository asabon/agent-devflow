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

Push the locally reviewed worktree branch, open a GitHub PR, and wait for the GitHub Actions CodeRabbit review to settle (`ai: changes-requested` or `ai: approved`) while preserving the worktree.

## Parameters

- Timebox: none
- Keep worktree: true (preserve the session worktree after PR creation for review follow-ups)
- Poll interval: 3m
- Poll timeout: 90m (accommodates CodeRabbit per-repo free-tier cooldown of up to 1 hour)
- Poll mechanism: run a single background shell loop that sleeps `Poll interval` between `${pr_view}` checks and exits only when a terminal label (`ai: approved` or `ai: changes-requested`) appears or `Poll timeout` is reached (avoid waking the AI agent via timer or schedule tools on every 3m tick so intermediate checks consume zero LLM tokens).

## Steps

1. Verify the worktree has a clean working tree (`git status`) and is up to date with `${base_branch}` if needed.
2. Push the worktree branch (`git push -u origin <branch>`) and open a PR using `${pr_create} --head <branch> --title "<PR title>" --body "<summary, Issue link, local review & test evidence>"`.
3. Wait for CodeRabbit review by launching a single background shell command that polls `${pr_view}` every `Poll interval` (up to `Poll timeout`) and exits only when the PR label becomes `ai: approved` or `ai: changes-requested`, or when `Poll timeout` expires. Let the command run in the background without waking the agent on intermediate ticks.
4. Branch on the observed PR label:
   - `ai: not-reviewed` or `ai: skipped`: continue waiting until `Poll timeout`; if still pending at timeout, exit to `pause-and-resume` with the PR URL and preserved worktree path.
   - `ai: changes-requested`: proceed directly to `address-review`.
   - `ai: approved`: proceed to `cleanup-worktree` for merge confirmation.

## Done when

- PR URL is recorded, worktree remains intact on disk, and `${pr_view}` observed a terminal review label (`ai: approved` or `ai: changes-requested`) or a clean timeout handoff.

## Reply with

- PR URL, worktree path (preserved), observed PR label (`ai: not-reviewed` / `ai: skipped` / `ai: changes-requested` / `ai: approved`), and next state.
