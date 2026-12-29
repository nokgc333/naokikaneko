# ADR-0007: The code is MIT, the content is not

- Status: accepted
- Files: `LICENSE`, `CONTENT_LICENSE.md`

## Context

The repository is public. Others may reuse the code, but the articles, images and profile are personal work that should not be republished.

## Decision

- Source code: MIT License.
- All rights reserved: `content/`, `public/images/uploads/` and the profile text on the About page. `CONTENT_LICENSE.md` says so.
- Images of third-party sites and products belong to their owners.

## Consequences

- Good: it is clear what may be reused, and GitHub still recognizes the repository as MIT.
- Bad: one repository has two sets of terms, so the README has to point it out.

## Revisit when

The articles should be reusable too. `CONTENT_LICENSE.md` could then move to a license such as CC BY.
