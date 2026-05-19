# Contributing to @hspotted/dataverse-dev-client

Thank you for your interest in contributing! This document describes how to get involved.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Commit Conventions](#commit-conventions)
- [Pull Request Process](#pull-request-process)
- [Releasing](#releasing)

---

## Code of Conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating you agree to abide by its terms.

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 10

### Setup

```bash
git clone https://github.com/hspotted/dataverse-dev-client.git
cd dataverse-dev-client
npm install
```

### Verify everything works

```bash
npm run verify
```

This runs typecheck → Biome check → ESLint → tests → build → pack dry-run in sequence.

---

## Development Workflow

| Command              | Description                            |
| -------------------- | -------------------------------------- |
| `npm run build`      | Compile to `dist/` with tsup           |
| `npm run typecheck`  | TypeScript type-checking (no emit)     |
| `npm run check`      | Biome: format + lint check             |
| `npm run check:fix`  | Biome: auto-fix format + lint issues   |
| `npm run lint`       | ESLint type-aware rules (requires tsc) |
| `npm run lint:fix`   | Auto-fix ESLint issues                 |
| `npm test`           | Run tests with Vitest                  |
| `npm run test:watch` | Run tests in watch mode                |
| `npm run verify`     | Full pre-publish verification          |

### Tooling

- **[Biome](https://biomejs.dev/)** — fast formatter and linter (replaces Prettier + most ESLint rules). Runs in milliseconds via a single binary.
- **[ESLint](https://eslint.org/) + [@typescript-eslint](https://typescript-eslint.io/)** — kept only for type-aware rules that require the TypeScript compiler (`no-unsafe-*`, `no-floating-promises`, etc.). These rules cannot be replicated without running `tsc`.

### Pre-commit hooks

[Lefthook](https://lefthook.dev/) runs automatically on commit:

- **pre-commit** — Biome check + ESLint on staged files (parallel)
- **commit-msg** — `commitlint`: validates your commit message format

---

## Commit Conventions

This project follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).

### Format

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

### Types

| Type       | When to use                                            |
| ---------- | ------------------------------------------------------ |
| `feat`     | A new feature                                          |
| `fix`      | A bug fix                                              |
| `docs`     | Documentation changes only                             |
| `style`    | Formatting, missing semicolons, etc. (no logic change) |
| `refactor` | Code change that is neither a fix nor a feature        |
| `perf`     | Performance improvement                                |
| `test`     | Adding or fixing tests                                 |
| `build`    | Changes to build system or dependencies                |
| `ci`       | Changes to CI/CD configuration                         |
| `chore`    | Maintenance tasks                                      |

### Examples

```
feat(repository): add createAndReturn overload with select option
fix(query): prevent $ from being URL-encoded in OData params
docs(readme): update installation instructions
chore(deps): upgrade typescript to 5.8
```

### Breaking changes

Add `!` after the type and include a `BREAKING CHANGE:` footer:

```
feat(repository)!: change create() return type to Promise<void>

BREAKING CHANGE: create() no longer returns the entity id. Use createAndReturn() if you need the created record.
```

---

## Pull Request Process

1. **Fork** the repository and create your branch from `main`.
2. **Name your branch** following the pattern: `<type>/<short-description>`, e.g., `feat/add-batch-support`.
3. **Write tests** for any new behaviour.
4. **Run `npm run verify`** and ensure it passes.
5. **Open a Pull Request** against `main` with a clear title and description.
6. **Link any related issues** in the PR description using `Closes #<issue>`.
7. At least one maintainer review is required before merging.

---

## Releasing

Releases are automated via [release-please](https://github.com/googleapis/release-please). When a release PR is merged:

1. `CHANGELOG.md` is updated automatically.
2. `package.json` version is bumped according to Conventional Commits.
3. A GitHub Release is created with the changelog.
4. The publish workflow runs `npm publish`.

Maintainers do not need to manually version or tag releases.
