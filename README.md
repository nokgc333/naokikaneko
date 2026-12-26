# naokikaneko.com

English | [日本語](README.ja.md)

[![CI](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml/badge.svg)](https://github.com/nokgc333/naokikaneko/actions/workflows/ci.yml)

The source of my portfolio site, [naokikaneko.com](https://naokikaneko.com): works, a technical blog, a profile and a contact form.
The pages of the site are in Japanese.

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS and Vitest.

## Development

Requires Node.js 24.15 or later.

```sh
npm ci
npm run dev
```

| Command | Purpose |
|---------|---------|
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier |
| `npm run type-check` | TypeScript |
| `npm run test:coverage` | Unit tests; fails below 95% coverage |
| `npm run build` | Production build |

## License

[MIT](LICENSE)
