# ADR-0004: React Compiler stays on

- Status: accepted
- Code: `next.config.ts`

## Context

React Compiler memoizes components at build time. It is optional in Next.js, so its cost should be known.

## Measurements

One production build each on the same machine, with Next.js 16.5.3.

| | Client JavaScript, uncompressed | Compile step |
|---|---|---|
| `reactCompiler: true` | 798,529 bytes | 2.9 s |
| `reactCompiler: false` | 793,177 bytes | 2.2 s |

The compiler adds 0.7% of JavaScript and less than a second to the build.

## Decision

Keep it on. Components need no hand-written `useMemo` or `useCallback`, and ESLint's `react-hooks` rules report code that the compiler cannot handle.

## Consequences

- Good: memoization is not something to remember in review.
- Bad: the build runs a Babel plugin, which is one more place to look when something breaks.
- Not measured: how many renders it saves. The pages are mostly static, so the gain is probably small.

## Revisit when

The compiler causes a bug or slows the build down noticeably. Turning it off is a one-line change.
