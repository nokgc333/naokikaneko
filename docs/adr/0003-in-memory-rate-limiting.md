# ADR-0003: Rate limits are counted in memory

- Status: accepted
- Code: `src/lib/security/rate-limit.ts`, `oauth-rate-limit.ts`, `client-ip.ts`

## Context

The contact form sends mail, so repeated requests could flood the inbox or use up the sending quota. The login routes can be hammered as well. The site is small and has no external data store.

## Decision

- A client is the first address in `x-forwarded-for`, then `x-real-ip`. Requests without either share one count.
- A fixed window is counted in a `Map`:
  - Contact form: 5 requests per client in 10 minutes.
  - Login routes: 10 requests per client in 10 minutes, counted apart from the contact form.
- A request over the limit gets status 429.

## Consequences

- Good: no dependency, a few dozen lines, easy to test, and normal use never reaches the limit.
- Bad: on a serverless host every instance has its own count, and a cold start clears it. An attack spread over instances is slowed down, not stopped.
- Bad: the address can be trusted only behind a proxy that overwrites these headers, as Vercel does.
- The form has other layers too: a 16 KB limit on the request body, a hidden field that catches bots, and validation of every field.

## Alternatives

- A shared store such as Redis: exact counts, but one more service to run and pay attention to, which is too much for this traffic.
- A CAPTCHA: it puts the work on every visitor.

## Revisit when

Abuse is seen, or traffic grows. Only `checkRateLimit` has to change to use a shared store.
