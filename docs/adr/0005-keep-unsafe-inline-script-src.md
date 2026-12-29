# ADR-0005: Inline scripts stay allowed in the Content Security Policy

- Status: accepted
- Code: `src/lib/security/security-headers.ts`, `e2e/headers.spec.ts`

## Context

Removing `'unsafe-inline'` from `script-src` would make cross-site scripting harder. Next.js, however, writes inline scripts into static pages to start the app, and each of them would need a nonce or a hash.

## Measurements

Each option was tried on a local production build with Next.js 16.4.

| Option | Result |
|---|---|
| Subresource integrity (`experimental.sri`) with `script-src 'self'` | Does not work: the inline scripts are blocked and buttons stop responding |
| Nonce | No violations, but every page renders on request and is sent with `Cache-Control: no-store`. The median time to first byte rose from 1.4 ms to 4.6 ms on the home page and from 1.4 ms to 21.3 ms on a blog post |
| Hashes | The inline scripts differ per page and per build, which one static header cannot express |

On a serverless host the nonce would also add cold starts and lose the edge cache.

## Decision

Keep `script-src 'self' 'unsafe-inline'`.

- The site serves only its owner's files and sanitized articles, and never writes visitor input into HTML. There is little for the stricter policy to stop.
- Static delivery is worth more to visitors.
- The other directives stay strict: `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'` and `form-action 'self'`.

## Consequences

- Good: pages stay static and cacheable.
- Bad: the policy does not stop an injected inline script. Sanitizing and not echoing input have to.
- End-to-end tests fail when one of the main pages violates the policy.

## Revisit when

- A feature writes visitor input or external content into HTML.
- A third-party script is added.
- Next.js supports hashes for static pages.
