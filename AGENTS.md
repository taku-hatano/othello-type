# AGENTS.md

## 目的

このファイルは、このリポジトリで作業するエージェント向けのローカルガイドラインです。

## 品質チェック

変更作業の完了前に、次のコマンドを実行してください。

1. `pnpm typecheck`
2. `pnpm format:check`
3. `pnpm lint`
4. `pnpm test`

## 自動修正コマンド（任意）

フォーマットやLintの修正が必要な場合のみ使用してください。

- `pnpm format`
- `pnpm lint:fix`
