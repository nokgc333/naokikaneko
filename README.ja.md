# naokikaneko.com

[English](README.md) | 日本語

[![CI](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml)
[![Security](https://github.com/nokgc333/naokikaneko/actions/workflows/security.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/security.yml)

ポートフォリオサイト [naokikaneko.com](https://naokikaneko.com) のソースコードです。制作物, 技術ブログ, プロフィール, 問い合わせフォームがあります。

## 画面

| 制作物の一覧（カテゴリで絞り込み） | 制作物の詳細 |
|---|---|
| ![カテゴリのタブがある制作物の一覧](docs/images/work-list.png) | ![制作物の詳細ページ](docs/images/work-detail.png) |

| ブログの記事 | 問い合わせ（どのページでも開ける） |
|---|---|
| ![目次があるブログの記事](docs/images/blog-article.png) | ![問い合わせのパネル](docs/images/contact.png) |

## 主な機能

- **制作物**: カテゴリで絞り込める一覧
- **ブログ**: 同じ絞り込みに加え, グリッドとリストの切り替え, 日付順の並べ替え, 目次, 関連記事
- **問い合わせフォーム**: 全てのページで開けます。入力をブラウザーとサーバーの両方で確かめ, メールで送ります
- **2通りの編集方法**: ブラウザーで使う管理画面（`/admin`）と, GitのMDXファイル
- **検索と共有**: サイトマップ, 構造化データ, 共有したときに出る画像の自動生成

## 構成

```mermaid
flowchart LR
  visitor([閲覧者]) --> cdn[Vercel CDN]
  cdn --> pages["静的なページ"]
  content["content/*.mdx"] -- ビルド --> pages
  visitor -- 問い合わせ --> contact["/api/contact"]
  contact --> mail[(Resend)]
  editor([編集者]) --> admin["/admin<br/>(Decap CMS)"]
  admin -- ログイン --> oauth["/api/decap-oauth/*"]
  oauth --> github[(GitHub OAuth)]
  admin -- 保存 --> repo[(mainブランチ)]
  repo -- 配信 --> cdn
```

ページはビルドのときに作ります。サーバーで動くのは, 問い合わせと管理画面のログインだけです。

| 場所 | 内容 |
|---|---|
| `content/` | 記事（`work/` と `blog/`） |
| `src/app/` | ページとAPIのルート。処理は書かず, 薄く保つ |
| `src/components/`, `src/hooks/` | 画面の部品 |
| `src/lib/content/` | 記事の読み込み, 検証, 絞り込み |
| `src/lib/contact/` | 問い合わせの入力の定義, メール, 受け付けの処理 |
| `src/lib/security/` | 回数の制限, 本文の大きさの上限, セキュリティヘッダー |
| `src/lib/seo/` | メタデータ, 構造化データ, 共有用の画像 |
| `public/admin/` | 管理画面 |
| `e2e/` | ブラウザーでのテスト |
| `docs/adr/` | 設計記録（英語） |

Next.js（App Router）, React, TypeScript, Tailwind CSS, daisyUI, Zod, React Hook Formで作っています。

## セットアップ

Node.js 24.15以上が必要です。`.nvmrc` は24系を指定しています。

```sh
npm ci
cp .env.example .env.local
npm run dev
```

`http://localhost:3000` で開きます。環境変数が無くてもサイトは動き, 次の2つの機能だけが使えません。

| 環境変数 | 使う機能 | 値 |
|---|---|---|
| `RESEND_API_KEY` | 問い合わせ | ResendのAPIキー |
| `ADMIN_EMAIL` | 問い合わせ | 問い合わせを受け取るアドレス |
| `CONTACT_MAIL_FROM` | 問い合わせ | 送信元。`名前 <address@your-domain>` の形で, Resendで認証したドメインを使う |
| `GITHUB_OAUTH_CLIENT_ID` | 管理画面のログイン | GitHub OAuth AppのClient ID |
| `GITHUB_OAUTH_CLIENT_SECRET` | 管理画面のログイン | 同じアプリのClient Secret |

OAuth Appのcallback URLは `<サイトのURL>/api/decap-oauth/callback` です。環境変数が足りない機能は500を返し, 足りない名前だけをログに出します。値は出しません。

ログインせずに手元の記事を編集するときは, 別のターミナルで `npm run cms:proxy` を動かし, `http://localhost:3000/admin` を開きます。記事の書き方は [CONTENT_GUIDE.md](CONTENT_GUIDE.md) にあります。

## コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発用のサーバー |
| `npm run build`, `npm run start` | 本番用のビルドと, そのサーバー |
| `npm run lint` | ESLint。複雑さと関数の長さの上限も確かめる |
| `npm run format`, `npm run format:check` | Prettierでの整形と, 検査だけ |
| `npm run type-check` | TypeScriptの型検査 |
| `npm run test`, `npm run test:watch` | 単体テスト |
| `npm run test:coverage` | 単体テスト。カバレッジが95%を下回ると失敗 |
| `npm run test:e2e` | Playwrightによるブラウザーでのテスト。アクセシビリティの検査を含む |
| `npm run test:performance` | Lighthouseによる性能の予算の検査 |
| `npm run content:check` | 記事のfrontmatter, 日付, 画像の検査 |
| `npm run secrets:check` | リポジトリ全体の秘密情報の検査 |
| `npm run cms:proxy` | 管理画面を手元で使うためのサーバー |
| `npm run prepare` | Gitのフックの設定。`npm ci` が自動で実行する |

`test:e2e` は, 最初に1回 `npx playwright install chromium` が必要です。`test:performance` は, 先に本番用のビルドが必要です。

## 品質

プルリクエストごとに, Lint, 整形, 記事, 型の検査, 単体テスト, 本番用のビルド, ブラウザーでのテスト, 性能の予算, 依存パッケージの監査, 依存の差分の検査, CodeQLを実行し, 全ての合格を必須にしています。安全の検査は毎週も実行します。

Lighthouse（モバイル, CIでの3回の中央値）:

| ページ | 性能 | 最大の内容が表示されるまで | 転送量 |
|---|---|---|---|
| トップ | 1.00 | 1.1秒 | 335 KB |
| ブログの一覧 | 1.00 | 1.3秒 | 688 KB |
| ブログの記事 | 0.99 | 1.3秒 | 1,195 KB |
| 制作物の詳細 | 1.00 | 1.7秒 | 607 KB |

転送量の多くは日本語のWebフォントです。この選択の理由は [ADR-0006](docs/adr/0006-performance-budgets-and-fonts.md) にあります。

## 設計記録

| 記録 | 決めたこと |
|---|---|
| [0001](docs/adr/0001-mdx-content-pipeline.md) | 記事はMDXファイルにし, サーバーで描画する |
| [0002](docs/adr/0002-decap-cms-with-own-github-oauth.md) | Decap CMSを使い, GitHubのログインはこのサイトで処理する |
| [0003](docs/adr/0003-in-memory-rate-limiting.md) | 回数の制限はメモリで数える |
| [0004](docs/adr/0004-react-compiler.md) | React Compilerを有効のままにする |
| [0005](docs/adr/0005-keep-unsafe-inline-script-src.md) | Content Security Policyで, インラインスクリプトを許したままにする |
| [0006](docs/adr/0006-performance-budgets-and-fonts.md) | 性能の予算をCIで守り, 日本語のフォントは表示の後に差し替えない |
| [0007](docs/adr/0007-license-split.md) | コードはMIT, 記事と画像は対象外 |
| [0008](docs/adr/0008-automation-and-branch-protection.md) | コミット前の検査, 必須の検査, 上げずに留める版 |

## 配信

Vercelがプッシュごとにビルドします。`main` は公開中のサイトに, プルリクエストは確認用のURLに配信します。上の環境変数は, Vercelのプロジェクトの設定に登録します。

## セキュリティ

脆弱性は, [SECURITY.md](SECURITY.md)（英語）の方法で, 非公開で知らせてください。

## ライセンス

コードは [MIT License](LICENSE) です。記事, 画像, プロフィールの文章は対象外です（[CONTENT_LICENSE.md](CONTENT_LICENSE.md)）。
