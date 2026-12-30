# ADR-0002: Decap CMS with a GitHub login served by this site

- Status: accepted
- Code: `public/admin/`, `src/app/api/decap-oauth/`

## Context

Articles should be editable in a browser. The site has no database, and a login should not need another service contract or a server that is always running.

## Decision

- The content manager is Decap CMS at `/admin`. Its GitHub backend commits a saved article straight to `main`.
- Decap needs a server to exchange the GitHub login for a token. Two API routes of this site do it:
  - `GET /api/decap-oauth/auth` stores a random `state` in a cookie and redirects to GitHub.
  - `GET /api/decap-oauth/callback` checks the `state`, exchanges the code and hands the token to the editor window with `postMessage`.
- The login is kept narrow:
  - The only scope is `public_repo`, which is enough because the repository is public.
  - The `state` is compared in constant time. Its cookie is `HttpOnly`, `SameSite=Lax`, limited to the login path, `Secure` over HTTPS, and expires after 10 minutes.
  - Both routes are rate limited, separately from the contact form ([ADR-0003](0003-in-memory-rate-limiting.md)).
  - The token is sent only to a window of this site's origin.
- The editor script can use that token, so the page loads one exact version of it with an `integrity` hash. The browser refuses the script if the CDN returns anything else.

## Consequences

- Good: no extra service, and the login is covered by the tests of this repository.
- Bad: a save lands on `main` without a pull request, so a local `main` can fall behind. Start every branch from the latest `main`.
- Bad: Decap drops frontmatter fields that its configuration does not list. `cms-config.test.ts` fails when the configuration and the schema differ.
- The real GitHub login is not part of the automated tests, which replace GitHub's answers.
- `/admin` and the files below it are outside the Content Security Policy, because the page loads the editor from a CDN.
- Bad: Dependabot does not see the editor version. To update it, change the version in `public/admin/index.html` and replace the hash with the output of `curl -s <script URL> | openssl dgst -sha384 -binary | openssl base64 -A`.

## Alternatives

- Netlify Identity with Git Gateway: it ties the hosting to Netlify.
- A third-party OAuth relay: one more service that sees the token.
- Git only: no editing in a browser.

## Revisit when

There is a second editor, or the repository becomes private. A private repository needs the wider `repo` scope.
