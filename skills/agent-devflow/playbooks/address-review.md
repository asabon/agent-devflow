---
id: address-review
title: Address Review
phase: extract
lifecycle: hardened
kind: work
checks:
  - ${test}
  - ${lint}
  - ${typecheck}
writes:
  - ${code}
exits:
  - to: cleanup-worktree
    when: PR has ai: approved label and all checks pass
    on: pass
  - to: end
    when: fixes were pushed for ai: changes-requested and waiting for CodeRabbit re-review, or PR is still ai: not-reviewed / ai: skipped
    on: pass
  - to: pause-and-resume
    when: a check fails or human clarification is needed on review feedback
    on: fail
---

# Address Review

## Purpose

Check PR review labels (`ai: not-reviewed`, `ai: skipped`, `ai: changes-requested`, `ai: approved`), resume the session worktree when changes are requested, apply fixes with tests, and push updates for re-review.

## Parameters

- Timebox: none
- Label contract: `ai: not-reviewed` / `ai: skipped` = wait; `ai: changes-requested` = fix; `ai: approved` = review complete

## Steps

1. Run `${pr_view}` to inspect the current PR labels and review comments.
2. Branch on the observed PR label:
   - If `ai: approved`: confirm checks and exit to `cleanup-worktree`.
   - If `ai: not-reviewed` or `ai: skipped` and no human review comments exist: report that CodeRabbit review is pending/skipped and exit to `end` without modifying code.
   - If `ai: changes-requested` (or human review comments exist): continue to step 3.
3. Resume the session worktree using `${wt_cmd} resume -SessionId "<conversation-id>"` (or `-Branch "<branch>"`) and switch to that directory.
4. For each requested change, verify whether it is a valid bug or design gap (following [Fix root causes](../principles.md#fix-root-causes)), update `${code}` and add regression tests where appropriate.
5. Run `${test}`, `${lint}`, and `${typecheck}` in the worktree and confirm all exit 0.
6. Commit the fixes and run `git push` to update the PR and re-trigger GitHub Actions CodeRabbit review.

## Done when

- Either `${pr_view}` shows `ai: approved` with green checks, or all `ai: changes-requested` items are fixed, verified by `${test}`, `${lint}`, `${typecheck}`, and pushed to the PR branch.

## Reply with

- Observed PR label, summary of addressed review comments (if any), check outputs, and next step (`cleanup-worktree` or waiting for CodeRabbit re-review).
