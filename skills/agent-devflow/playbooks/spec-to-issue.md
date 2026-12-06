---
id: spec-to-issue
title: Spec to Issue
phase: expand
lifecycle: tracer
kind: work
writes: []
irreversible:
  - ${issue_create}
exits:
  - to: implement-issue
    when: the GitHub Issue is created and the user wants implementation to start now
  - to: end
    when: the GitHub Issue is created for later and no immediate implementation is requested
---

# Spec to Issue

## Purpose

Refine a rough idea or requirement with the user in chat on the main tree, lock down scope and acceptance criteria, and file a well-structured GitHub Issue after user approval.

## Parameters

- Timebox: none
- Workspace: main tree (do not create a worktree during specification)

## Steps

1. Inspect relevant codebase files in read-only mode to ground the specification in existing architecture and constraints.
2. Discuss requirements, edge cases, non-goals, and test expectations with the user until scope is clear, following [Smallest change that works](../principles.md#smallest-change-that-works).
3. Draft the Issue body containing: background, concrete requirements, acceptance criteria (checkable list), out-of-scope items, and verification plan (`${test}`, `${lint}`, `${typecheck}`).
4. [human-gate] Present the drafted Issue title and body to the user and ask for explicit approval to create the GitHub Issue.
5. [irreversible] Run `${issue_create}` with the approved title and body, and record the resulting Issue number and URL.

## Done when

- The user approved the specification and `${issue_create}` output confirms the GitHub Issue URL and number.

## Reply with

- Issue number and URL, summary of accepted criteria, and whether proceeding to `implement-issue` or stopping at `end`.
