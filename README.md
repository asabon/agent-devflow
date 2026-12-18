# agent-devflow

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/asabon/agent-devflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/asabon/agent-devflow/actions/workflows/ci.yml)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-vajra_0.3.0-purple.svg)](skills/agent-devflow/SKILL.md)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933.svg?logo=node.js&logoColor=white)](skills/agent-devflow/scripts/flow.mjs)
[![GitHub Issues](https://img.shields.io/github/issues/asabon/agent-devflow)](https://github.com/asabon/agent-devflow/issues)

English | [日本語](README.ja.md)

A solo, Issue-driven development workflow skill generated with `vajra`. It guides an AI coding agent from chat-based specification refinement to GitHub Issue creation, session-isolated implementation via `git worktree` (`agent-worktree`), exhaustive pre-PR local AI review, PR creation, and CodeRabbit PR label-driven review handling.

## Features

- **Spec-to-Issue in main tree**: Refine requirements and acceptance criteria in chat before creating a GitHub Issue (with explicit human approval).
- **Automatic `git worktree` isolation**: Each implementation session automatically creates and works inside an isolated worktree via [agent-worktree](https://github.com/asabon/agent-worktree) (`wt.mjs`, cross-platform Node.js CLI; `wt.ps1` wrapper also supported), enabling parallel multi-session development without polluting `main`.
- **Independent local AI pre-review**: Audits the full diff in an independent context (`local-review`) before opening a PR, catching bugs, design flaws, and missing tests locally to minimize CodeRabbit review usage.
- **CodeRabbit PR label contract**: Handles GitHub Actions–triggered CodeRabbit reviews via PR labels (`ai: not-reviewed`, `ai: skipped`, `ai: changes-requested`, `ai: approved`, `ai: unknown`).
- **Reusable across repositories**: Repository-specific commands and paths are parameterized as bindings in `.flow/agent-devflow/project.md`.

## Prerequisites

This workflow relies on the following external tools and GitHub Actions integrations:

1. **[asabon/agent-worktree](https://github.com/asabon/agent-worktree)**: Installed so `wt.mjs` (Node.js 18+ cross-platform CLI; backward-compatible `wt.ps1` wrapper also available on Windows) can manage session-isolated `git worktree` creation, resume, and cleanup.
2. **[asabon/ai-review-status-labeler](https://github.com/asabon/ai-review-status-labeler)** (v1.3.0+): Configured on the target repository so CodeRabbit review outcomes automatically apply PR labels (`ai: not-reviewed`, `ai: skipped`, `ai: changes-requested`, `ai: approved`, `ai: unknown`).
3. **Scheduled re-review trigger** (e.g. via `asabon/asabon.github.io`): A periodic GitHub Actions workflow that re-triggers CodeRabbit on unreviewed/skipped PRs (accommodating per-repo free-tier rate limits) so `agent-devflow` only needs to poll for `ai: approved`.

## Installation & Setup

Install the skill globally (`-g`):

```bash
npx skills add asabon/agent-devflow -g
```

To update later, run `npx skills update -g`. *(If you prefer to pin a specific release tag, use `npx skills add https://github.com/asabon/agent-devflow/tree/v0.1.0 -g`.)*

Run `/agent-devflow setup` in your target repository to inspect its toolchain, check prerequisites, and create `.flow/agent-devflow/project.md` (plus `.gitignore` entries) interactively. Or create `.flow/agent-devflow/project.md` manually at the root of your target repository (see [skills/agent-devflow/bindings.md](skills/agent-devflow/bindings.md) for all required bindings, or run `node skills/agent-devflow/scripts/flow.mjs install` to generate a skeleton):

```yaml
---
test: pnpm test
lint: pnpm lint
typecheck: pnpm typecheck
code: [src/**, test/**]
wt_cmd: node "$HOME/.agents/skills/agent-worktree/scripts/wt.mjs"
issue_create: gh issue create
issue_view: gh issue view
pr_create: gh pr create
pr_view: gh pr view
base_branch: main
---
```

Invoke the skill explicitly with `/agent-devflow`.

## Usage (How You Develop With It)

A typical feature goes through four user interactions—everything between Issue approval and PR approval runs autonomously:

1. **Refine the spec & create an Issue** *(in main tree)*
   ```text
   /agent-devflow I want to add user authentication. Let's refine the spec and create an Issue.
   ```
   - The agent discusses requirements and acceptance criteria with you, then asks for approval at a `[human-gate]` before running `gh issue create`.

2. **Implement, locally review, open PR & wait for `ai: approved`** *(autonomous, in isolated worktree)*
   ```text
   /agent-devflow Implement Issue #12 and take it through PR and CodeRabbit approval.
   ```
   - The agent automatically creates a session worktree (`wt.mjs create`), implements and tests (`test-after`), runs an independent-context `local-review` loop, opens the PR (`git push` + `gh pr create`), polls CodeRabbit PR labels (up to 90m), and fixes `ai: changes-requested` automatically (up to 5 iterations) until `ai: approved` is granted.

3. **Merge the PR yourself** *(on GitHub)*
   - Once the agent reports `ai: approved`, review and merge the PR on GitHub yourself.

4. **Clean up the worktree & branch** *(after merging)*
   ```text
   /agent-devflow I merged PR #15. Please clean up the worktree.
   ```
   - The agent verifies `MERGED` via `gh pr view`, removes the worktree and local branch (`wt.mjs cleanup`), and pulls `main`.

### Ad-hoc Prompts
- **Set up or reconfigure a repository** *(main tree)*: `/agent-devflow setup`
- **Read-only investigation** *(main tree)*: `/agent-devflow Investigate how authentication tokens are refreshed.`
- **Quick bug fix** *(isolated worktree)*: `/agent-devflow Fix the login redirect bug.`
- **Resume an earlier session**: `/agent-devflow Resume my previous worktree session.`

## Workflow Graph

```mermaid
flowchart TD
  router([router])
  spec_to_issue["Spec to Issue"]
  implement_issue["Implement Issue"]
  bug_fix["Bug Fix"]
  local_review{{"Local AI Pre-Review (tracer → hardened)"}}
  create_pr["Create PR"]
  address_review["Address Review"]
  cleanup_worktree["Cleanup Worktree"]
  investigation[/"Investigation"/]
  pause_and_resume[/"Pause and Resume"/]
  end_((end))

  router --> spec_to_issue
  router --> implement_issue
  router --> bug_fix
  router --> local_review
  router --> create_pr
  router --> address_review
  router --> cleanup_worktree
  router --> investigation
  router --> pause_and_resume

  spec_to_issue --> implement_issue
  spec_to_issue --> end_
  implement_issue --> local_review
  implement_issue --> bug_fix
  implement_issue --> end_
  bug_fix --> local_review
  bug_fix --> investigation
  local_review --> create_pr
  local_review --> implement_issue
  create_pr --> address_review
  create_pr --> cleanup_worktree
  create_pr --> pause_and_resume
  address_review --> cleanup_worktree
  address_review --> address_review
  address_review --> pause_and_resume
```

## Playbooks

| Playbook | Kind | Purpose |
|---|---|---|
| [spec-to-issue](skills/agent-devflow/playbooks/spec-to-issue.md) | work | Refine specs in chat on the main tree and create a GitHub Issue after approval (`[human-gate]`) |
| [implement-issue](skills/agent-devflow/playbooks/implement-issue.md) | work | Auto-create a session worktree via `wt.mjs`, implement the Issue, and run tests (`test-after`) |
| [bug-fix](skills/agent-devflow/playbooks/bug-fix.md) | work | Write a failing reproduction test, fix the root cause, and pass all checks |
| [local-review](skills/agent-devflow/playbooks/local-review.md) | gate | Audit the full diff in an independent context until zero blocking findings remain |
| [create-pr](skills/agent-devflow/playbooks/create-pr.md) | work | Push branch and open a PR via `gh pr create`, preserve the worktree, and poll CodeRabbit PR labels (up to 90m) |
| [address-review](skills/agent-devflow/playbooks/address-review.md) | work | Loop on CodeRabbit PR labels (max 5 iterations) until `ai: approved`, fixing issues and pushing updates |
| [cleanup-worktree](skills/agent-devflow/playbooks/cleanup-worktree.md) | work | Wait for the user to merge (`[human-gate]`), verify `MERGED`, and remove the worktree via `wt.mjs cleanup` |
| [investigation](skills/agent-devflow/playbooks/investigation.md) | service | Read-only codebase investigation on the main tree (`writes: []`) |
| [pause-and-resume](skills/agent-devflow/playbooks/pause-and-resume.md) | service | Pause or resume a session worktree using `wt.mjs current` / `resume` |

## CodeRabbit PR Label Contract

| PR Label | Workflow Behavior |
|---|---|
| `ai: not-reviewed` / `ai: skipped` | Poll periodically (up to 90m for 1h free-tier cooldown); hand off to `pause-and-resume` on timeout |
| `ai: changes-requested` | Resume worktree, fix findings with tests, push, and wait for re-review (max 5 iterations) |
| `ai: approved` | Review complete; ask the user to merge and clean up the worktree in `cleanup-worktree` |
| `ai: unknown` | Unrecognized CodeRabbit review verdict; hand off to `pause-and-resume` for human inspection |

## License

[MIT](LICENSE)
