---
id: pause-and-resume
title: Pause and Resume
phase: any
lifecycle: any
kind: service
writes: []
exits:
  - to: implement-issue
    when: resuming an in-progress Issue implementation worktree
  - to: address-review
    when: resuming an open PR to check labels or address CodeRabbit feedback
  - to: cleanup-worktree
    when: resuming an approved or merged PR for cleanup
  - to: end
    when: current session state is summarized and paused cleanly
---

# Pause and Resume

## Purpose

Safely pause an in-progress session or automatically locate and resume an existing session's `git worktree` and PR context across multiple sessions.

## Parameters

- Timebox: none

## Steps

1. Run `${wt_cmd} current --session-id "<conversation-id>"` (when a session ID is available) and `${wt_cmd} list` to inspect active worktrees, session bindings, and PR statuses.
2. If resuming an existing task:
   - Run `${wt_cmd} resume --session-id "<conversation-id>"` (or `--branch "<branch>"`), inspect `git status` and `git log -n 5`, and check `${pr_view}` if a PR exists.
   - Route to `implement-issue`, `address-review`, or `cleanup-worktree` based on the observed state.
3. If pausing mid-task:
   - Summarize completed work, uncommitted or committed state in the worktree, and the exact next step, then exit to `end`.

## Done when

- Either the active worktree context is restored and routed to the next playbook, or a clean handoff summary with worktree path and branch is reported.

## Reply with

- Active worktree path and branch, PR status (if any), and the chosen exit.
