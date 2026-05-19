# Security Checklist — @hspotted/dataverse-dev-client

Use this checklist when reviewing changes, preparing a release, or onboarding a new consumer project.

---

## Package Development

- [ ] No client secrets, connection strings, or private keys in any source file
- [ ] No `.env` files committed to the repository
- [ ] No hardcoded tenant IDs, client IDs, or Dataverse URLs in source code
- [ ] No token logging (`console.log(token)` or similar)
- [ ] No Authorization header in thrown errors
- [ ] No manual token storage outside MSAL
- [ ] No confidential client flows (client credentials, client certificate)
- [ ] All required options validated at startup with readable errors

## Package Build and Tarball

- [ ] `npm run verify` passes completely
- [ ] `npm pack --dry-run` output reviewed
- [ ] Tarball contains only: `dist/`, `README.md`, `SECURITY.md`, `CHANGELOG.md`, `LICENSE`, `package.json`
- [ ] Tarball contains no sourcemaps (unless intentionally enabled)
- [ ] Tarball contains no `.env` files
- [ ] Tarball contains no test files
- [ ] Tarball contains no credentials or tokens

## Consumer Project

- [ ] Package installed as `devDependency`
- [ ] Package imported only through dynamic `import()` guarded by `import.meta.env.DEV`
- [ ] No static import of this package from production-safe modules
- [ ] `.env.dataverse` added to `.gitignore`
- [ ] Production `dist/` checked for MSAL references (see production bundle safety guide)
- [ ] `VITE_TENANT_ID` and `VITE_CLIENT_ID` not exposed in production bundle

## Entra ID Configuration

- [ ] SPA (public client) app registration, no client secret
- [ ] Redirect URI matches `VITE_REDIRECT_URI` exactly
- [ ] `user_impersonation` delegated permission added
- [ ] Admin consent granted if required
- [ ] Separate app registration used per environment

## npm Publishing

- [ ] `"private": false` (or removed) consciously before publishing
- [ ] Version bumped intentionally
- [ ] npm Trusted Publishing (OIDC) configured where possible
- [ ] npm 2FA enabled on maintainer account
- [ ] No long-lived npm tokens in CI secrets
- [ ] Package access set to `restricted` unless public is intentional
