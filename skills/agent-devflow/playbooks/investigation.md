---
id: investigation
title: Investigation
phase: any
lifecycle: any
kind: service
writes: []
exits:
  - to: spec-to-issue
    when: findings should be turned into a scoped GitHub Issue
  - to: bug-fix
    when: investigation isolated a concrete defect to fix immediately
  - to: end
    when: the question is answered with file-and-line evidence
---

# Investigation

## Purpose

Answer questions, explore architecture, or diagnose issues in read-only mode on the main tree without creating a worktree or editing files.

## Parameters

- Timebox: 1 session
- Writes: none (`writes: []`)

## Steps

1. Search the codebase and read relevant files, tests, and git history (`git log`, `${issue_view}`, `${pr_view}`) without modifying any files.
2. Verify any hypothesis using read-only commands or existing logs; record exact `file:line` references and command outputs.
3. Summarize findings and recommend whether to file an Issue (`spec-to-issue`), fix a bug (`bug-fix`), or conclude (`end`).

## Done when

- The question is answered with verified `file:line` citations or observed read-only command output.

## Reply with

- Concise answer with `file:line` evidence and recommended next playbook (if any).
