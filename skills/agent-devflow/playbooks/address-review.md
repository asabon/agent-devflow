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
  - to: address-review
    when: PR still has ai: changes-requested after re-review and iteration count is below Max review iterations
    on: pass
  - to: pause-and-resume
    when: Max review iterations reached, poll timeout expired while ai: not-reviewed / ai: skipped, or a check/clarification blocks progress
    on: fail
---

# Address Review

## Purpose

Loop on CodeRabbit and human PR review feedback until the PR receives `ai: approved` (or hits the iteration/timeout cap), resuming the session worktree, fixing issues with tests, pushing updates, and waiting for external re-review.

## Parameters

- Max review iterations: 5
- Poll interval: 3m
- Poll timeout: 90m (accommodates CodeRabbit per-repo free-tier cooldown of up to 1 hour and external re-trigger workflows)
- Poll mechanism: run a single background shell loop that sleeps `Poll interval` between `${pr_view}` checks and exits only when a terminal label (`ai: approved` or `ai: changes-requested`) appears or `Poll timeout` is reached (avoid waking the AI agent via timer or schedule tools on every 3m tick so intermediate checks consume zero LLM tokens).
- Label contract: `ai: not-reviewed` / `ai: skipped` = wait; `ai: changes-requested` = fix; `ai: approved` = review complete

## Steps

1. Run `${pr_view}` to inspect the current PR labels and review comments, and check the current review iteration count against `Max review iterations`.
2. Branch on the observed PR label:
   - If `ai: approved`: confirm checks and exit to `cleanup-worktree`.
   - If `ai: not-reviewed` or `ai: skipped`: launch a single background shell loop that polls `${pr_view}` every `Poll interval` up to `Poll timeout` and exits only when the label settles or times out; if still pending at timeout, exit to `pause-and-resume`.
   - If `ai: changes-requested` (or human review comments exist): if `Max review iterations` is reached, exit to `pause-and-resume` for human intervention; otherwise continue to step 3.
3. Resume the session worktree using `${wt_cmd} resume -SessionId "<conversation-id>"` (or `-Branch "<branch>"`) and switch to that directory.
4. For each requested change, verify whether it is a valid bug or design gap (following [Fix root causes](../principles.md#fix-root-causes)), update `${code}` and add regression tests where appropriate.
5. Run `${test}`, `${lint}`, and `${typecheck}` in the worktree and confirm all exit 0.
6. Commit the fixes and run `git push` to update the PR so the external workflow can re-trigger CodeRabbit review.
7. Launch a single background shell loop that polls `${pr_view}` every `Poll interval` up to `Poll timeout` and exits only when the label settles to `ai: approved` (exit to `cleanup-worktree`), `ai: changes-requested` (loop via `address-review` if under `Max review iterations`), or `Poll timeout` expires (exit to `pause-and-resume`). Let the command run in the background without waking the agent on intermediate ticks.

## Done when

- Either `${pr_view}` shows `ai: approved` with green checks, or `Max review iterations` / `Poll timeout` triggered a clean handoff to `pause-and-resume`.

## Reply with

- Observed PR label, iteration count, summary of addressed review comments (if any), check outputs, and next step (`cleanup-worktree`, next `address-review` iteration, or `pause-and-resume`).
