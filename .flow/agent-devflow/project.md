---
# Values of agent-devflow's bindings for this repository. Lives at .flow/agent-devflow/project.md.
test: node skills/agent-devflow/scripts/validate.mjs skills/agent-devflow --project . && node --test
lint: echo "no linter configured"
typecheck: echo "no typechecker configured"
code: [skills/**, tests/**, .github/**, README.md, README.ja.md]
wt_cmd: powershell -ExecutionPolicy Bypass -File "$HOME\.gemini\config\skills\agent-worktree\scripts\wt.ps1"
issue_create: gh issue create
issue_view: gh issue view
pr_create: gh pr create
pr_view: gh pr view
base_branch: main
coderabbit_review: false
---

# Project notes

Facts about this repository (`agent-devflow`) that the workflow relies on.

## Toolchain

| Purpose | Command or tool |
|---|---|
| Test / Validate | `node skills/agent-devflow/scripts/validate.mjs skills/agent-devflow --project .` |
| Lint / typecheck | Not configured yet (markdown/skill repo) |
| Worktree isolation | `agent-worktree` (`wt.ps1`) |
| VCS host / review | GitHub (`gh`), GitHub Actions + CodeRabbit (`ai: *` PR labels) |

## Where things live

- Skill package: `skills/agent-devflow/` (detected from repository layout)
- Project workflow config: `.flow/agent-devflow/project.md`
- Default branch: `main`
