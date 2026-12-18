---
test: command that runs the project's test suite and exits non-zero on failure
lint: command that runs the project's linter or formatter check and exits non-zero on failure
typecheck: command that runs static type checking and exits non-zero on failure
code: globs of source and test files that implementation playbooks may edit
wt_cmd: command prefix to invoke agent-worktree wt.mjs (or wt.ps1 / git worktree fallback)
issue_create: command prefix to create a GitHub Issue (e.g. gh issue create)
issue_view: command prefix to read a GitHub Issue (e.g. gh issue view)
pr_create: command prefix to create a GitHub PR (e.g. gh pr create)
pr_view: command prefix to inspect a GitHub PR, labels, and comments (e.g. gh pr view)
base_branch: default integration branch name (e.g. main)
coderabbit_review: whether to wait for and branch on CodeRabbit PR labels (true or false)
---

# Bindings

Every value that changes from one repository to the next is a binding: commands, paths and globs, URLs, branch names, project keys, dashboards, thresholds of one service. Playbooks, the router and the principles write `${name}`; each project gives the value in `.flow/agent-devflow/project.md`. The skill itself names no repository, so it can be copied into any project of this kind.

A value is a string, or a list `[a, b]` (several globs or commands). The runtime fills the values in when it runs checks, guards commands and limits edits, and `flow status` shows them for the active playbook.
