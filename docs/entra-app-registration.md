# Entra ID App Registration — @hspotted/dataverse-dev-client

## Overview

This package authenticates users against Microsoft Dataverse using a **public client (SPA) app registration** in Microsoft Entra ID (formerly Azure AD). No client secret is used.

---

## Required App Registration Type

- **Type:** Single-page application (SPA)
- **Authentication flow:** Authorization Code with PKCE
- **Client secret:** ❌ None (public client only)

> ⚠️ Never add a client secret to a SPA app registration used with this package. Client secrets belong on backend services, not in browser code.

---

## Step-by-Step Configuration

### 1. Create the App Registration

In [Entra ID → App registrations → New registration](https://portal.azure.com/#blade/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/RegisteredApps):

- **Name:** e.g., `My App - Local Dev`
- **Supported account types:** Accounts in this organizational directory only (single tenant)
- **Redirect URI:** Platform = **Single-page application (SPA)**, URI = `http://localhost:5173`

> ⚠️ The redirect URI must match **exactly** what you provide as `redirectUri` in your app. A mismatch causes `AADSTS50011: The redirect URI does not match`.

### 2. Configure the Redirect URI

Under **Authentication → Single-page application → Redirect URIs**:

- Add `http://localhost:5173` (or your dev server port).
- Do not add production URLs here. Use a separate app registration for production.

### 3. Add Dataverse API Permission

Under **API permissions → Add a permission → APIs my organization uses**:

Search for **Dynamics CRM** (or **Common Data Service**).

Add:

| Permission           | Type      |
| -------------------- | --------- |
| `user_impersonation` | Delegated |

Click **Grant admin consent** if your organization requires admin consent for this permission.

### 4. Verify Authority

This package uses tenant-specific authority:

```
https://login.microsoftonline.com/{tenantId}
```

Use your actual Tenant ID (available in Entra ID → Overview).

> Do not use `common` or `organizations` authority unless you explicitly support multi-tenant scenarios.

---

## Environment Variables

```env
VITE_TENANT_ID=00000000-0000-0000-0000-000000000000
VITE_CLIENT_ID=00000000-0000-0000-0000-000000000000
VITE_DATAVERSE_URL=https://yourorg.api.crm4.dynamics.com
VITE_REDIRECT_URI=http://localhost:5173
```

Replace placeholders with your actual values.

---

## Dataverse Security Roles Still Apply

Even with a valid token, users must have the appropriate **Dataverse security roles** to access records. Authentication grants identity; Dataverse authorization controls what data they can read or write.

---

## Separate Registrations per Environment

Use **separate app registrations** for dev, test, and production:

| Environment | Redirect URI                  | Notes          |
| ----------- | ----------------------------- | -------------- |
| Dev         | `http://localhost:5173`       | SPA, no secret |
| Test        | `https://test.yourdomain.com` | SPA, no secret |
| Production  | N/A for this package          | Use Xrm.WebApi |

---

## Common Errors

| Error                        | Cause                                                        |
| ---------------------------- | ------------------------------------------------------------ |
| `AADSTS50011`                | Redirect URI mismatch                                        |
| `AADSTS65001`                | Admin consent not granted                                    |
| `AADSTS70011: invalid_scope` | `user_impersonation` not added or wrong resource             |
| `invalid_resource`           | Wrong Dataverse URL or scope                                 |
| `Popup blocked`              | Browser blocked the login popup; use `loginMode: "redirect"` |
