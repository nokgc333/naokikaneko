# ADR-0008: Checks before a commit, required checks and pinned major versions

- Status: accepted
- Code: `.husky/`, `.lintstagedrc.json`, `.secretlintrc.json`, `.github/workflows/`, `.github/dependabot.yml`, `package.json`

## Context

`main` is what visitors see, so a mistake must not reach it unnoticed. A secret is worse: once pushed it counts as leaked, even if CI finds it. At the same time the content manager commits straight to `main` with the owner's login ([ADR-0002](0002-decap-cms-with-own-github-oauth.md)), and protection must not break saving an article.

## Decision

### Before a commit

- `npm ci` installs a Git hook. It checks only the staged files: ESLint and Prettier for code, Prettier for JSON, CSS and YAML, and secretlint for every file except `package-lock.json`.
- secretlint was chosen because npm installs it with everything else. `gitleaks` would be a separate installation on every machine.
- GitHub's secret scanning and push protection are the second line.

### Protection of `main`

Two rulesets on GitHub:

| Rule | Exception |
|---|---|
| No deletion, no force push, linear history | none |
| Changes come from a pull request, are squashed, and pass every check | the repository owner |

- The exception exists for saves from the content manager. Changes to the code always go through a pull request.
- The required checks are lint, types, unit tests, build, end-to-end tests, performance budgets, dependency audit, dependency review, CodeQL and the title of the pull request.

### Dependency updates

- Dependabot looks for new versions of the npm packages and the GitHub Actions every Monday. Minor and patch versions of npm packages come as one pull request, to keep the number of reviews small.
- An update is merged only when it passes the same checks as any other change.
- Renovate can be configured in more detail, but it needs a GitHub App. Dependabot is already part of GitHub.

### Versions that are held back

| Package | Version | Reason |
|---|---|---|
| `eslint` | 9 | The React, import and accessibility plugins that `eslint-config-next` uses do not accept version 10 |
| `typescript` | 6.0 | `typescript-eslint` accepts versions below 6.1 |
| `@types/node` | 24 | Matches the Node.js version that runs the site |

### Vulnerable packages below a dependency

When a package pins a vulnerable version of its own dependency, `overrides` in `package.json` raises it for that package only, so other users of the same dependency keep their version. Today this is `postcss-selector-parser` below `@tailwindcss/typography`. Remove an override once the package has caught up.

## Consequences

- Good: secrets and formatting mistakes are stopped before they are in the history, and history cannot be rewritten.
- Bad: the owner's login can skip the checks on `main`. Keeping that to article saves is a habit, not a rule that GitHub enforces.
- Bad: an article saved in the content manager is checked only after it is on `main`.

## Alternatives

- Decap's editorial workflow, which opens a pull request for every save: it would remove the exception, but makes a small correction slow.

## Revisit when

There is a second editor, or the plugins support the newer major versions.
