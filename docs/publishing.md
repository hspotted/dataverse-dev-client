# Publishing Guide — @hspotted/dataverse-dev-client

## Before You Publish

> ⚠️ `"private": true` is set in `package.json` during development. You must consciously change this before publishing.

**Run the full verification first:**

```sh
npm run verify
```

This runs: `typecheck → biome check → lint → test → build → npm pack --dry-run`

---

## Pre-Publishing Checklist

```
[ ] Package builds without errors
[ ] All tests pass
[ ] TypeScript typecheck passes
[ ] npm pack --dry-run output reviewed
[ ] dist/ contains no sourcemaps (unless intentionally enabled)
[ ] Package tarball contains no .env files
[ ] Package tarball contains no local config
[ ] Package tarball contains no test credentials
[ ] Package tarball contains no access tokens
[ ] Package tarball contains no screenshots with sensitive data
[ ] README has dev-only warning
[ ] SECURITY.md exists
[ ] CHANGELOG.md updated
[ ] Version bumped intentionally (npm version patch|minor|major)
[ ] package.json "private" set to false (or removed)
[ ] Package access configured intentionally (restricted vs public)
[ ] Provenance/Trusted Publishing configured when using npm
```

---

## Option A — npm Private Package

### Remove the private flag

```json
{
  "private": false,
  "publishConfig": {
    "access": "public"
  }
}
```

For a scoped package (`@hspotted/...`), `"access": "public"` is required to publish it as a free OSS package. Omitting it (or setting `"restricted"`) would require a paid npm organization subscription.

### Publish securely

Prefer **npm Trusted Publishing** (OIDC) over long-lived tokens. With GitHub Actions:

1. Configure the package on [npmjs.com](https://www.npmjs.com) under **Publishing → Trusted Publishers**.
2. Add your GitHub repository as a trusted publisher.
3. Use the provided publish workflow (`.github/workflows/publish.yml`).

This avoids storing `NPM_TOKEN` secrets entirely.

### If a token is unavoidable

- Use a **granular access token** (not a legacy token).
- Scope it to the single package.
- Set a short expiration.
- Revoke it immediately after use.
- Never commit it to source code or `.npmrc`.

### npm organization hardening

- Enable 2FA on all maintainer accounts.
- Use npm Teams to control package access.
- Audit package access: `npm access list packages @hspotted`.

---

## Option B — GitHub Packages

Add to `package.json`:

```json
{
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

Publish with:

```sh
npm publish
```

### Consumer .npmrc

Consumers must add to their project's `.npmrc`:

```
@hspotted:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

They need a GitHub Personal Access Token (classic or fine-grained) with `read:packages` scope, or use GitHub Actions with `GITHUB_TOKEN`.

---

## Bump version before publishing

```sh
npm version patch   # 0.1.0 → 0.1.1
npm version minor   # 0.1.0 → 0.2.0
npm version major   # 0.1.0 → 1.0.0
```

---

## Verify tarball contents

```sh
npm pack --dry-run
```

Expected included files:

```
dist/index.js
dist/index.d.ts
README.md
SECURITY.md
CHANGELOG.md
LICENSE
package.json
```

Anything else should be investigated.
