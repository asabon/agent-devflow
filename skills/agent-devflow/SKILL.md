---
name: agent-devflow
description: Solo developer Issue-driven workflow with automatic git worktree isolation per session (agent-worktree), independent local AI pre-review to minimize CodeRabbit usage, and PR label-driven review handling. Only use when the user invokes agent-devflow by name.
compatibility: Requires Node.js 18+ for scripts/flow.mjs.
---

# agent-devflow

Solo Issue-driven development workflow: refine specifications in chat into a GitHub Issue, implement autonomously inside a session-isolated `git worktree` (`agent-worktree`), run an independent-context local AI review to catch issues before CodeRabbit runs, open a PR, and handle CodeRabbit PR review labels (`ai: not-reviewed`, `ai: skipped`, `ai: changes-requested`, `ai: approved`, `ai: unknown`) through merge and worktree cleanup.

Read [principles.md](principles.md) once at the start of a task.

## How to run

Follow the graph by hand. A `${...}` in a playbook is a project binding: a command, path or other value this repository sets in `.flow/agent-devflow/project.md`. If `.flow/agent-devflow/project.md` does not exist yet, run [setup](playbooks/setup.md) first to inspect the repository's toolchain files, check prerequisites, and create `.flow/agent-devflow/project.md` after user confirmation before starting. If a specific value is missing there, ask the user; never guess it.

1. Match the request to one playbook below and read its file. Say which one you picked.
2. Do its steps in order. Say which step you skip and why; never drop one silently.
3. At a `[human-gate]` step, present what the user must decide and ask them (with your choice dialog or buttons where you have them), then wait for their answer before the steps behind it.
4. When every step is done, run the playbook's `checks` and confirm its "Done when".
5. Take the exit whose condition holds and continue in that playbook; checks that fail take an exit marked `on: fail`.
6. Stop only at `[human-gate]` steps or when waiting on external CodeRabbit PR review; run autonomously across intermediate playbooks.

## Routing

| Request | Playbook |
|---|---|
| Set up or reconfigure `agent-devflow` for this repository (`setup`) | [setup](playbooks/setup.md) |
| Discuss a rough idea, refine requirements in chat, or file a GitHub Issue | [spec-to-issue](playbooks/spec-to-issue.md) |
| Implement an approved Issue in an isolated session worktree | [implement-issue](playbooks/implement-issue.md) |
| Fix an unexpected bug or regression | [bug-fix](playbooks/bug-fix.md) |
| Run pre-PR independent local AI review | [local-review](playbooks/local-review.md) |
| Push branch and open a PR for CodeRabbit / human review | [create-pr](playbooks/create-pr.md) |
| Check PR review labels or address CodeRabbit / reviewer feedback | [address-review](playbooks/address-review.md) |
| Merge an approved PR and clean up its worktree | [cleanup-worktree](playbooks/cleanup-worktree.md) |
| Read-only codebase investigation, architecture question, or debugging | [investigation](playbooks/investigation.md) |
| Pause work or resume an existing session worktree | [pause-and-resume](playbooks/pause-and-resume.md) |
| Nothing above fits | Pick the closest playbook, say which and why, or ask one question |

## Phases

| Lifecycle | Means | Leaves through |
|---|---|---|
| tracer | Active implementation and tests inside an isolated worktree | [local-review](playbooks/local-review.md) |
| hardened | Independently reviewed, all checks green, ready for PR and merge | - |

See [graph.md](graph.md) for the full workflow graph and [profile.md](profile.md) for the choices behind it.
