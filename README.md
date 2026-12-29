# naokikaneko.com

English | [日本語](README.ja.md)

[![CI](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml)
[![Security](https://github.com/nokgc333/naokikaneko/actions/workflows/security.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/security.yml)

The source of my portfolio site, [naokikaneko.com](https://naokikaneko.com): works, a technical blog, a profile and a contact form.
The pages of the site are in Japanese.

## Screens

| Works, filtered by category | A work |
|---|---|
| ![List of works with category tabs](docs/images/work-list.png) | ![Page of one work](docs/images/work-detail.png) |

| A blog post | Contact, open on any page |
|---|---|
| ![Blog post with its table of contents](docs/images/blog-article.png) | ![Contact panel](docs/images/contact.png) |

## Features

- **Works**: a list that can be filtered by category
- **Blog**: the same filter, grid or list view, sorting by date, a table of contents and related posts
- **Contact form**: opens on every page, checks the input in the browser and on the server, and sends it by mail
- **Two ways to edit**: a browser-based content manager at `/admin`, or MDX files in Git
- **Search and sharing**: sitemap, structured data, and a generated image for every page that is shared

## Architecture

```mermaid
flowchart LR
  visitor([Visitor]) --> cdn[Vercel CDN]
  cdn --> pages["Static pages"]
  content["content/*.mdx"] -- build --> pages
  visitor -- contact form --> contact["/api/contact"]
  contact --> mail[(Resend)]
  editor([Editor]) --> admin["/admin<br/>(Decap CMS)"]
  admin -- login --> oauth["/api/decap-oauth/*"]
  oauth --> github[(GitHub OAuth)]
  admin -- save --> repo[(main branch)]
  repo -- deploy --> cdn
```

Pages are generated at build time. Only the contact form and the login of the content manager run on the server.

| Path | Contents |
|---|---|
| `content/` | Articles: `work/` and `blog/` |
| `src/app/` | Pages and API routes, kept thin |
| `src/components/`, `src/hooks/` | User interface |
| `src/lib/content/` | Reading, validating and filtering articles |
| `src/lib/contact/` | Contact form: schema, mail, request handler |
| `src/lib/security/` | Rate limits, request size, security headers |
| `src/lib/seo/` | Metadata, structured data, sharing images |
| `public/admin/` | Content manager |
| `e2e/` | Browser tests |
| `docs/adr/` | Design records |

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, daisyUI, Zod and React Hook Form.

## Setup

Requires Node.js 24.15 or later; `.nvmrc` selects version 24.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

The site is at `http://localhost:3000`. It works without any environment variable; only these two features need them:

| Variable | Needed for | Value |
|---|---|---|
| `RESEND_API_KEY` | Contact form | API key of Resend |
| `ADMIN_EMAIL` | Contact form | Address that receives the messages |
| `CONTACT_MAIL_FROM` | Contact form | Sender, as `Name <address@your-domain>`, on a domain verified in Resend |
| `GITHUB_OAUTH_CLIENT_ID` | Content manager login | Client ID of a GitHub OAuth app |
| `GITHUB_OAUTH_CLIENT_SECRET` | Content manager login | Client secret of the same app |

The callback URL of the OAuth app is `<site>/api/decap-oauth/callback`. A feature without its variables answers with status 500 and logs the missing names, never the values.

To edit articles locally without a login, run `npm run cms:proxy` in a second terminal and open `http://localhost:3000/admin`. [CONTENT_GUIDE.md](CONTENT_GUIDE.md) (Japanese) explains how to write an article.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm run start` | Production build, and a server for it |
| `npm run lint` | ESLint, including limits on complexity and function length |
| `npm run format`, `npm run format:check` | Prettier: fix, or only check |
| `npm run type-check` | TypeScript |
| `npm run test`, `npm run test:watch` | Unit tests |
| `npm run test:coverage` | Unit tests; fails below 95% coverage |
| `npm run test:e2e` | Browser tests with Playwright, including accessibility checks |
| `npm run test:performance` | Performance budgets with Lighthouse |
| `npm run content:check` | Frontmatter, dates and images of the articles |
| `npm run secrets:check` | Secrets in the whole repository |
| `npm run cms:proxy` | Local server for the content manager |
| `npm run prepare` | Installs the Git hook; `npm ci` runs it |

`test:e2e` needs a browser once: `npx playwright install chromium`. `test:performance` needs a production build first.

## Quality

Every pull request has to pass linting, formatting, article, type and unit checks, the production build, browser tests, performance budgets, a dependency audit, dependency review and CodeQL. The security checks also run every week.

Lighthouse, mobile, median of three runs in CI:

| Page | Performance | Largest contentful paint | Transferred |
|---|---|---|---|
| Home | 1.00 | 1.1 s | 335 KB |
| Blog list | 1.00 | 1.3 s | 688 KB |
| Blog post | 0.99 | 1.3 s | 1,195 KB |
| Work | 1.00 | 1.7 s | 607 KB |

The Japanese web font is most of what a page transfers; [ADR-0006](docs/adr/0006-performance-budgets-and-fonts.md) explains the choice.

## Design records

| Record | Decision |
|---|---|
| [0001](docs/adr/0001-mdx-content-pipeline.md) | Articles are MDX files rendered on the server |
| [0002](docs/adr/0002-decap-cms-with-own-github-oauth.md) | Decap CMS with a GitHub login served by this site |
| [0003](docs/adr/0003-in-memory-rate-limiting.md) | Rate limits are counted in memory |
| [0004](docs/adr/0004-react-compiler.md) | React Compiler stays on |
| [0005](docs/adr/0005-keep-unsafe-inline-script-src.md) | Inline scripts stay allowed in the Content Security Policy |
| [0006](docs/adr/0006-performance-budgets-and-fonts.md) | Performance budgets in CI, and Japanese text that never swaps its font |
| [0007](docs/adr/0007-license-split.md) | The code is MIT, the content is not |
| [0008](docs/adr/0008-automation-and-branch-protection.md) | Checks before a commit, required checks and pinned major versions |

## Deployment

Vercel builds every push: `main` goes to the live site, a pull request gets a preview. The variables above are set in the project settings of Vercel.

## Security

Please report a vulnerability privately, as [SECURITY.md](SECURITY.md) describes.

## License

The code is under the [MIT License](LICENSE). The articles, images and profile text are not: see [CONTENT_LICENSE.md](CONTENT_LICENSE.md).
