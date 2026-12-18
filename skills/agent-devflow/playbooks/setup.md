---
id: setup
title: Setup
phase: any
lifecycle: any
kind: service
exits:
  - to: end
    when: project configuration and .gitignore are verified and prerequisites are reported
---

# Setup

## Purpose

Configure or update `agent-devflow` for the current repository on the main tree: check prerequisites, inspect toolchain files, create or update `.flow/agent-devflow/project.md`, and ensure `.gitignore` covers runtime state files.

## Parameters

- Timebox: 1 session
- Workspace: main tree (do not create a worktree during setup)

## Steps

1. Check if `.flow/agent-devflow/project.md` already exists and read it if present. Inspect repository toolchain and VCS files (e.g., `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, CI configuration files, `git remote -v`, and default branch) to detect project commands and structure.
2. Check prerequisites in read-only mode and record any missing tools or auth issues:
   - `node --version` (Node.js 18+ for `scripts/flow.mjs` / `scripts/validate.mjs`)
   - `gh auth status` (GitHub CLI authentication for `${issue_create}`, `${issue_view}`, `${pr_create}`, `${pr_view}`)
   - `agent-worktree` (`wt.mjs` availability for `${wt_cmd}`, or `wt.ps1` / `git worktree` fallback)
3. Draft the proposed bindings for `.flow/agent-devflow/project.md` based on [bindings.md](../bindings.md) — covering `test`, `lint`, `typecheck`, `code`, `wt_cmd`, `issue_create`, `issue_view`, `pr_create`, `pr_view`, `base_branch`, and `coderabbit_review` (`true` if CodeRabbit `ai: *` PR label automation is configured, `false` otherwise) — along with concise project notes.
4. Inspect `.gitignore` at the repository root for runtime state and worktree entries (`.flow/*/state.json`, `.flow/*/log.jsonl`, `.flow/*/runs/`, and any local worktree directory if worktrees are created inside the repository).
5. [human-gate] Present the proposed `.flow/agent-devflow/project.md` contents, any suggested `.gitignore` additions, and prerequisite check results to the user, and ask for explicit confirmation or adjustments.
6. Write or update `.flow/agent-devflow/project.md` and (when approved) update `.gitignore` with the confirmed entries.
7. Verify that every binding declared in [bindings.md](../bindings.md) is populated in `.flow/agent-devflow/project.md`, run `${test}` (or a dry-run check of the configured commands) if applicable, and summarize the setup result.

## Done when

- `.flow/agent-devflow/project.md` exists with user-confirmed bindings for every entry in [bindings.md](../bindings.md), `.gitignore` is verified, and prerequisite status is reported.

## Reply with

- Path to `.flow/agent-devflow/project.md`, summary of configured bindings, `.gitignore` status, and any prerequisite or manual follow-up items.
