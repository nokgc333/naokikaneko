# ADR-0001: Articles are MDX files rendered on the server

- Status: accepted
- Code: `src/lib/content/`, `src/components/article-body.tsx`

## Context

Works and blog posts should live in Git, stay editable both in a browser-based content manager and in a text editor, and fail early when their metadata is wrong.

## Decision

- Articles are `content/work/*.mdx` and `content/blog/*.mdx`. `gray-matter` reads the frontmatter and a `zod` schema (`schema.ts`) validates it, so an article with a missing or misshapen field stops the build.
- `next-mdx-remote/rsc` compiles the body on the server. Both kinds of article share one component; only blog posts get heading ids.
  - `remark-gfm` adds tables, task lists and strikethrough.
  - `rehype-slug` adds the heading ids.
  - `rehype-sanitize` runs last, so nothing is added to the page after it.
- The table of contents is built from the same Markdown (`toc.ts`). It repeats the `user-content-` prefix that the sanitizer puts on ids, so its links match the headings.
- Articles cannot use React components. Only the task list checkbox is replaced, to give it an accessible name.

## Consequences

- Good: articles are plain data, every page is generated at build time, and HTML inside an article cannot run scripts.
- Bad: an article cannot contain an interactive part, and links to a heading carry the longer `user-content-` id.
- The build does not notice an impossible date, a slug that differs from the file name or a missing thumbnail. `npm run content:check` does, and CI runs it. Nothing checks the images inside an article.

## Alternatives

- `@next/mdx`, where a file is a route: validating frontmatter and listing articles would need a separate index, and it fits the content manager badly.
- A database or a hosted content API: it would give up the Git history of the articles.

## Revisit when

An article needs an interactive part. Allow that one component, and review the sanitizer at the same time.
