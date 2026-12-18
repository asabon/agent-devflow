# agent-devflow

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/asabon/agent-devflow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/asabon/agent-devflow/actions/workflows/ci.yml)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-vajra_0.3.0-purple.svg)](skills/agent-devflow/SKILL.md)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933.svg?logo=node.js&logoColor=white)](skills/agent-devflow/scripts/flow.mjs)
[![GitHub Issues](https://img.shields.io/github/issues/asabon/agent-devflow)](https://github.com/asabon/agent-devflow/issues)

[English](README.md) | 日本語

`vajra` を使って作成した、個人開発向けの Issue ドリブン開発ワークフロースキルです。チャットでの仕様詰めから GitHub Issue 化、`git worktree`（`agent-worktree`）によるセッションごとの自動隔離実装、PR 前の徹底的なローカル AI レビュー、PR 作成、CodeRabbit の PR ラベルに応じた指摘対応・マージ後クリーンアップまでを一貫して支援します。

## 特徴

- **メインツリーでの仕様詰め → Issue 化**: チャットで AI と仕様・受け入れ条件を詰め、人間の承認（Human Gate）後に GitHub Issue を作成します。
- **`git worktree` による自動環境隔離**: Issue 実装時は [agent-worktree](https://github.com/asabon/agent-worktree)（クロスプラットフォーム対応 Node.js CLI の `wt.mjs`、Windows 向け後方互換ラッパー `wt.ps1` も利用可）を使ってセッション専用の worktree を自動作成・移動し、複数セッションでの並行開発を可能にします。
- **独立コンテキストでの事前ローカル AI レビュー**: PR 作成前に別コンテキストで diff 全体・設計・エッジケース・セキュリティを徹底レビュー（`local-review`）し、CodeRabbit の無料枠消費と指摘数を抑えます。
- **CodeRabbit PR ラベル連携**: GitHub Actions で自動実行される CodeRabbit の結果を PR ラベル（`ai: not-reviewed` / `ai: skipped` / `ai: changes-requested` / `ai: approved` / `ai: unknown`）で判定し、待機・修正・完了・エスカレーションを分岐します。
- **リポジトリ非依存の再利用性**: コマンドやパスはバインディング（`${...}`）として抽象化されており、別リポジトリでも `.flow/agent-devflow/project.md` を用意するだけで再利用できます。

## 前提条件

このワークフローは、以下の外部スキルおよび GitHub Actions 連携を前提としています：

1. **[asabon/agent-worktree](https://github.com/asabon/agent-worktree)**: セッションごとの `git worktree` 作成・復帰・クリーンアップを行う `wt.mjs`（Node.js 18+ 対応。Windows 向け後方互換ラッパー `wt.ps1` も利用可）がインストールされていること。
2. **[asabon/ai-review-status-labeler](https://github.com/asabon/ai-review-status-labeler)**（v1.3.0 以降）: 対象リポジトリに導入されており、CodeRabbit のレビュー結果に応じて PR ラベル（`ai: not-reviewed`, `ai: skipped`, `ai: changes-requested`, `ai: approved`, `ai: unknown`）が自動付与されること。
3. **未レビュー PR への定期再レビューキック機構**（例：`asabon/asabon.github.io` の定期ワークフロー）: CodeRabbit の無料枠制限によるスキップや再レビュー待ちの PR に対し、外部から定期的に再レビューをキックする仕組みが動いていること（`agent-devflow` 自体は再キックせず、`ai: approved` の付与をポーリング待機します）。

## インストール・初期設定

スキルをグローバル（`-g`）にインストールします：

```bash
npx skills add asabon/agent-devflow -g
```

更新する際は `npx skills update -g` を実行してください。*（特定のリリース版に固定したい場合は `npx skills add https://github.com/asabon/agent-devflow/tree/v0.1.0 -g` を使用してください）*

対象リポジトリで `/agent-devflow setup` を実行すると、ツールチェーンの検出・前提ツールの確認・`.flow/agent-devflow/project.md` の生成（および `.gitignore` の整備）を対話的に行えます。手動で対象リポジトリのルートに `.flow/agent-devflow/project.md` を作成することも可能です（一覧は [skills/agent-devflow/bindings.md](skills/agent-devflow/bindings.md) を参照。`node skills/agent-devflow/scripts/flow.mjs install` で雛形生成も可能です）：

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

チャットから `/agent-devflow` を指定して起動します。

## 使い方（開発の進め方）

通常の機能開発では、ユーザーが操作するのは以下の4ステップだけです（Issue 承認後から `ai: approved` 獲得までは AI が自律実行します）：

1. **仕様を詰めて Issue を作成する** *（メインツリーで対話）*
   ```text
   /agent-devflow ユーザー認証機能を追加したいので、仕様を詰めて Issue にしてください
   ```
   - AI と要件・受け入れ条件（AC）を詰め、最後の確認（`[human-gate]`）で承認すると GitHub Issue が作成されます。

2. **実装〜ローカル AI レビュー〜PR 作成〜CodeRabbit 承認待ち** *（worktree 内で自律実行）*
   ```text
   /agent-devflow Issue #12 を実装して、PR 作成と CodeRabbit の承認（ai: approved）まで進めてください
   ```
   - AI が自動で専用 worktree を作成（`wt.mjs create`）し、実装・テスト、独立コンテキストの事前ローカルレビュー（`local-review`）、PR 作成（`git push` + `gh pr create`）まで進めます。
   - PR 作成後もそのままラベルを定期ポーリング（上限90分）し、`ai: changes-requested` が出れば自動で修正・再 push（最大5回ループ）して **`ai: approved` になるまで完了しません**。

3. **PR をマージする** *（人間が GitHub 上で実施）*
   - AI から `ai: approved` の報告を受けたら、ユーザー自身で PR を確認・マージします（AI はマージを行いません）。

4. **worktree とローカルブランチを片付ける** *（マージ後に報告）*
   ```text
   /agent-devflow PR #15 をマージしました。worktree を片付けてください
   ```
   - AI が `gh pr view` で `MERGED` を確認したうえで `wt.mjs cleanup` を実行し、`main` ブランチを最新化します。

### その他のスポット利用例
- **リポジトリの初期設定・再設定をしたい** *（メインツリー）*: `/agent-devflow setup`
- **調査・質問だけしたい** *（メインツリー・読み取り専用）*: `/agent-devflow 認証トークンの更新処理を調査して`
- **突発バグを直したい** *（worktree 自動隔離）*: `/agent-devflow ログイン後のリダイレクト不具合を修正して`
- **別セッションの作業を再開したい**: `/agent-devflow 前回の作業を再開して`

## ワークフロー図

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

## プレイブック一覧

| プレイブック | 種別 | 役割 |
|---|---|---|
| [spec-to-issue](skills/agent-devflow/playbooks/spec-to-issue.md) | work | メインツリーで仕様を詰め、承認（Human Gate）後に GitHub Issue を作成 |
| [implement-issue](skills/agent-devflow/playbooks/implement-issue.md) | work | `wt.mjs create` で worktree を自動作成・移動し、実装とテスト（`test-after`）を実施 |
| [bug-fix](skills/agent-devflow/playbooks/bug-fix.md) | work | 隔離 worktree 内で再現テスト作成 → 根本修正 → 各種チェック通過 |
| [local-review](skills/agent-devflow/playbooks/local-review.md) | gate | PR 前に独立コンテキストで diff 全体を監査し、指摘ゼロまで修正ループ |
| [create-pr](skills/agent-devflow/playbooks/create-pr.md) | work | `git push` と `gh pr create` で PR を作成し、worktree を保持したまま CodeRabbit のラベルをポーリング待機（上限90分） |
| [address-review](skills/agent-devflow/playbooks/address-review.md) | work | `ai: approved` になるまで CodeRabbit の指摘修正〜再レビュー待機をループ（最大5回） |
| [cleanup-worktree](skills/agent-devflow/playbooks/cleanup-worktree.md) | work | ユーザーのマージ完了報告（`[human-gate]`）後に `MERGED` を確認し、`wt.mjs cleanup` で worktree を削除 |
| [investigation](skills/agent-devflow/playbooks/investigation.md) | service | メインツリーでの読み取り専用調査・設計相談（`writes: []`） |
| [pause-and-resume](skills/agent-devflow/playbooks/pause-and-resume.md) | service | `wt.mjs current` / `resume` を使った複数セッション間の作業中断・復帰 |

## CodeRabbit PR ラベルの振る舞い

| PR ラベル | ワークフローの動作 |
|---|---|
| `ai: not-reviewed` / `ai: skipped` | CodeRabbit レビュー完了を定期ポーリング待機（1時間クールダウンを考慮し上限90分、タイムアウト時は `pause-and-resume` へ） |
| `ai: changes-requested` | `wt.mjs resume` で worktree に復帰し、修正・テスト・再 push して再レビューを待機（最大5回ループ） |
| `ai: approved` | レビュー完了（ユーザーのマージ後に `cleanup-worktree` で片付け） |
| `ai: unknown` | 判定不能な CodeRabbit レビュー結果を検出したため `pause-and-resume` へ移行し、人間による確認を依頼 |

## License

[MIT](LICENSE)
