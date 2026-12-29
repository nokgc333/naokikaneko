# ADR-0006: Performance budgets in CI, and Japanese text that never swaps its font

- Status: accepted
- Code: `.lighthouserc.cjs`, `src/app/layout.tsx`

## Context

A change should not make the site slower without anyone noticing. The Japanese web font is the heaviest part of a page, and swapping it in after the first paint moves the text.

## Decision

- Lighthouse CI measures five pages three times each and fails when a page is over its budget:

| | Home | Other pages |
|---|---|---|
| Performance score | 0.9 or more | 0.75 or more |
| Largest contentful paint | 2.8 s | 5 s |
| JavaScript transferred | 195 KB | 195 KB |
| Total transferred | 410 KB | 1.4 MB |
| Layout shift | 0.1 | 0.1 |
| Total blocking time | 200 ms | 200 ms |

- Roboto, for Latin text, uses `display: swap`. Noto Sans JP uses `display: optional` and is not preloaded: if it is late, the page keeps the system font instead of shifting.
- Helper text on the home page, such as the skip link, is English, because one Japanese label would load part of the Japanese font there.

## Measurements

The median run of each page in CI, with Next.js 16.5.3:

| Page | Score | Largest contentful paint | Total | Fonts |
|---|---|---|---|---|
| Home | 1.00 | 1.1 s | 335 KB | 38 KB |
| About | 1.00 | 1.1 s | 816 KB | 554 KB |
| Blog list | 1.00 | 1.3 s | 688 KB | 383 KB |
| Blog post | 0.99 | 1.3 s | 1,195 KB | 913 KB |
| Work | 1.00 | 1.7 s | 607 KB | 302 KB |

A slower machine gives lower numbers, so the budgets leave room above these.

## Consequences

- Good: a slower page is found in the pull request that causes it.
- Bad: a first visit may show the system font for Japanese text.
- Bad: Japanese pages still download 0.3 to 0.9 MB of fonts, because the font is split into many small files and a page loads each one it needs.

## Alternatives

- Only the regular weight of Noto Sans JP: about 40% less font data in an earlier comparison, but bold Japanese text would be synthesized.
- System fonts only for Japanese: the fastest option, but the letters would differ between operating systems.
- Inlining the CSS (`experimental.inlineCss`): the HTML grew from 12 KB to 599 KB and the page painted later.

## Revisit when

The look of Japanese text may change. Both font alternatives would allow tighter budgets.
