# naokikaneko.com

[English](README.md) | 日本語

[![CI](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml)

ポートフォリオサイト [naokikaneko.com](https://naokikaneko.com) のソースコードです。制作物, 技術ブログ, プロフィール, 問い合わせフォームがあります。

## 使っている技術

Next.js（App Router）, React, TypeScript, Tailwind CSS, Vitest。

## 開発

Node.js 24.15以上が必要です。

```sh
npm ci
npm run dev
```

| コマンド | 内容 |
|---------|------|
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier |
| `npm run type-check` | 型検査 |
| `npm run test:coverage` | 単体テスト。カバレッジが95%未満なら失敗する |
| `npm run build` | 本番用のビルド |

## ライセンス

[MIT](LICENSE)
