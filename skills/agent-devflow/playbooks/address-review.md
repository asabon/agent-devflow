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
    when: PR has ai: approved label (or ${coderabbit_review} = false and fixes are pushed) and all checks pass
    on: pass
  - to: address-review
    when: PR still has ai: changes-requested after re-review (${coderabbit_review} = true) and iteration count is below Max review iterations
    on: pass
  - to: pause-and-resume
    when: Max review iterations reached, PR has ai: unknown, poll timeout expired while ai: not-reviewed / ai: skipped (${coderabbit_review} = true), or a check/clarification blocks progress
    on: fail
---

# Address Review

## Purpose

Loop on CodeRabbit (when `${coderabbit_review}` is `true`) and human PR review feedback until the PR is ready for merge (`ai: approved` when `${coderabbit_review}` is `true`, or fixes pushed with green checks when `false`), resuming the session worktree, fixing issues with tests, pushing updates, and waiting for external re-review when enabled.

## Parameters

- Max review iterations: 5
- Poll interval: 3m
- Poll timeout: 90m (accommodates CodeRabbit per-repo free-tier cooldown of up to 1 hour and external re-trigger workflows)
- Poll mechanism: run a single background shell loop that sleeps `Poll interval` between `${pr_view}` checks and exits only when a terminal label (`ai: approved`, `ai: changes-requested`, or `ai: unknown`) appears or `Poll timeout` is reached (avoid waking the AI agent via timer or schedule tools on every 3m tick so intermediate checks consume zero LLM tokens).
- Label contract: `ai: not-reviewed` / `ai: skipped` = wait; `ai: changes-requested` = fix; `ai: approved` = review complete; `ai: unknown` = unrecognized verdict, pause for human inspection

## Steps

1. Run `${pr_view}` to inspect the current PR labels and review comments, and check the current review iteration count against `Max review iterations`.
2. Branch on `${coderabbit_review}` and the observed PR state:
   - If `${coderabbit_review}` is `false`: if human review comments or CI failures exist, check `Max review iterations` (exit to `pause-and-resume` if reached) and otherwise continue to step 3; if no open feedback remains and checks pass, exit to `cleanup-worktree`.
   - If `${coderabbit_review}` is `true`:
     - If `ai: approved`: confirm checks and exit to `cleanup-worktree`.
     - If `ai: not-reviewed` or `ai: skipped`: launch a single background shell loop that polls `${pr_view}` every `Poll interval` up to `Poll timeout` and exits only when the label settles or times out; if still pending at timeout, exit to `pause-and-resume`.
     - If `ai: unknown`: exit to `pause-and-resume` with the PR URL and preserved worktree path so the user can inspect the unrecognized CodeRabbit review output on GitHub.
     - If `ai: changes-requested` (or human review comments exist): if `Max review iterations` is reached, exit to `pause-and-resume` for human intervention; otherwise continue to step 3.
3. Resume the session worktree using `${wt_cmd} resume --session-id "<conversation-id>"` (or `--branch "<branch>"`) and switch to that directory.
4. For each requested change, verify whether it is a valid bug or design gap (following [Fix root causes](../principles.md#fix-root-causes)), update `${code}` and add regression tests where appropriate.
5. Run `${test}`, `${lint}`, and `${typecheck}` in the worktree and confirm all exit 0.
6. Commit the fixes and run `git push` to update the PR (when `${coderabbit_review}` is `true`, so the external workflow can re-trigger CodeRabbit review).
7. If `${coderabbit_review}` is `false`, confirm checks pass and exit to `cleanup-worktree`; if `${coderabbit_review}` is `true`, launch a single background shell loop that polls `${pr_view}` every `Poll interval` up to `Poll timeout` and exits only when the label settles to `ai: approved` (exit to `cleanup-worktree`), `ai: changes-requested` (loop via `address-review` if under `Max review iterations`), `ai: unknown` (exit to `pause-and-resume` for human inspection), or `Poll timeout` expires (exit to `pause-and-resume`). Let the command run in the background without waking the agent on intermediate ticks.

## Done when

- Either `${coderabbit_review}` is `false` with fixes pushed and green checks, `${pr_view}` shows `ai: approved` with green checks, or `ai: unknown` / `Max review iterations` / `Poll timeout` triggered a clean handoff to `pause-and-resume`.

## Reply with

- Observed PR label, iteration count, summary of addressed review comments (if any), check outputs, and next step (`cleanup-worktree`, next `address-review` iteration, or `pause-and-resume`).
