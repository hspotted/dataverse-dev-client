# Threat Model — @hspotted/dataverse-dev-client

## Purpose

This document describes the security-relevant assets, trust boundaries, threats, and mitigations for the `@hspotted/dataverse-dev-client` package.

---

## Assets

| Asset                      | Description                                                                                              |
| -------------------------- | -------------------------------------------------------------------------------------------------------- |
| Dataverse access token     | Short-lived OAuth 2.0 token issued by Microsoft Identity Platform for delegated user access to Dataverse |
| User identity              | The signed-in user's Entra ID account and claims                                                         |
| Tenant ID                  | Identifies the Entra ID tenant                                                                           |
| Client ID                  | Identifies the SPA app registration in Entra ID                                                          |
| Dataverse environment URL  | Identifies the Dataverse organization                                                                    |
| Dataverse records          | Business data returned by the Web API                                                                    |
| npm package integrity      | The integrity of the published package tarball                                                           |
| Consumer production bundle | The compiled JavaScript shipped to end-users                                                             |

---

## Trust Boundaries

```
Browser (consumer app)
  ├── MSAL Browser (token acquisition, cache in sessionStorage/localStorage)
  ├── Microsoft Identity Platform (token issuance)
  ├── Dataverse Web API (business data)
  └── Consumer app code (this package is only loaded in dev mode)

npm registry
  └── Package tarball (verified by npm integrity hash)

CI/CD pipeline
  └── Builds, tests, and publishes the package
```

---

## Main Threats

### 1. Package Accidentally Bundled into Production

**Impact:** MSAL, tenant IDs, client IDs, and dev-mode authentication code ship to end-users.

**Likelihood:** High if developers use static imports carelessly.

### 2. Token Leakage Through Logs or Errors

**Impact:** Access token captured from browser console logs or error messages.

### 3. Secrets Added to Package Tarball

**Impact:** Credentials exposed via npm registry.

### 4. npm Package Tampering

**Impact:** Malicious code injected into dependency chain.

### 5. Compromised npm Token

**Impact:** Attacker publishes malicious versions of the package.

### 6. Over-Broad npm Registry Access

**Impact:** Compromised token can affect more packages than intended.

### 7. Misconfigured Redirect URI

**Impact:** Authorization code or token delivered to attacker's page.

### 8. Incorrect Tenant / Environment URL

**Impact:** Tokens issued for wrong tenant; data from wrong environment.

### 9. Over-Fetching Dataverse Metadata

**Impact:** Unnecessary data exposure and performance impact.

### 10. Overly Permissive Examples Copied into Production

**Impact:** Dev-only patterns end up in production bundles.

---

## Mitigations

| Threat                      | Mitigation                                               |
| --------------------------- | -------------------------------------------------------- |
| Production bundle inclusion | Dynamic `import()` guarded by `import.meta.env.DEV`      |
| Production bundle inclusion | No static export from production-safe modules            |
| Production bundle inclusion | `"sideEffects": false` enables tree-shaking              |
| Production bundle inclusion | README and docs warn explicitly                          |
| Token leakage               | No token logging anywhere in this package                |
| Token leakage               | No token in error messages or thrown errors              |
| Token leakage               | No raw `Authorization` header in error output            |
| Secrets in package          | `.npmignore` and `files` whitelist exclude all config    |
| Secrets in package          | No `.env` files committed or included                    |
| Secrets in package          | `npm pack --dry-run` in CI verifies tarball contents     |
| Package tampering           | npm provenance attestations on publish                   |
| Package tampering           | npm 2FA on maintainer accounts                           |
| Compromised token           | npm Trusted Publishing (OIDC) to avoid long-lived tokens |
| Compromised token           | Granular token with minimal scope if token required      |
| Over-broad access           | Scoped npm token per package                             |
| Redirect URI                | Exact match validation in Entra ID app registration      |
| Wrong tenant                | Required options validation at factory creation time     |
| Metadata over-fetch         | `$select` limits metadata queries                        |
| Examples misuse             | Docs clearly label all examples as dev-only              |
