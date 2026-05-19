# Production Bundle Safety — @hspotted/dataverse-dev-client

## Why This Package Is Dev-Only

This package uses `@azure/msal-browser` to acquire OAuth tokens from Microsoft Identity Platform directly in the browser. It is designed exclusively for local developer machines to access a real Dataverse environment during development.

Bundling it into a production app would:

- Ship MSAL code to real users unnecessarily.
- Expose your Entra ID tenant ID and client ID to anyone who reads your bundle.
- Risk authentication code paths running in Dynamics 365 where `Xrm.WebApi` already provides the correct, platform-managed API.

> ⚠️ Sensitive logic — service principals, application users, connection strings — belongs in a backend, never in a frontend JavaScript bundle.

---

## Safe Import Pattern

Always use a **dynamic import guarded by `import.meta.env.DEV`**:

```ts
// src/services/createDataverseServices.ts
export async function createLocalDataverseServices() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Local Dataverse services can only be created in development mode.",
    );
  }

  const { createDataverseDevClient } =
    await import("@hspotted/dataverse-dev-client");

  return createDataverseDevClient({
    dataverseUrl: import.meta.env.VITE_DATAVERSE_URL,
    tenantId: import.meta.env.VITE_TENANT_ID,
    clientId: import.meta.env.VITE_CLIENT_ID,
    redirectUri: import.meta.env.VITE_REDIRECT_URI,
  });
}
```

Vite removes dead code guarded by `import.meta.env.DEV` in production builds (it is `false` at build time).

---

## Forbidden Pattern

```ts
// ❌ NEVER do this in production-safe modules
import { createDataverseDevClient } from "@hspotted/dataverse-dev-client";
```

Static imports are always included in the bundle, regardless of runtime conditions.

---

## Vite Mode Example

Use separate modes to activate different service implementations:

```ts
// src/services/index.ts
import type { AppServices } from "./AppServices.js";

export async function createServices(): Promise<AppServices> {
  const runtime = import.meta.env.VITE_APP_RUNTIME;

  if (import.meta.env.DEV && runtime === "dataverse") {
    const { createLocalDataverseServices } =
      await import("./createLocalDataverseServices.js");
    return createLocalDataverseServices();
  }

  if (runtime === "dynamics") {
    const { createDynamicsServices } =
      await import("./createDynamicsServices.js");
    return createDynamicsServices();
  }

  const { createMockServices } = await import("./createMockServices.js");
  return createMockServices();
}
```

---

## Vite Alias-by-Mode Example

Alternatively, use a Vite alias to swap the service module entirely per mode:

```ts
// vite.config.ts
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    resolve: {
      alias:
        mode === "dataverse"
          ? { "@app/services": "/src/services/dataverseServices.ts" }
          : { "@app/services": "/src/services/mockServices.ts" },
    },
  };
});
```

---

## Verifying Your Production Build

After running `vite build`, check the production `dist/` folder:

```powershell
# Should return no matches in a correct production build
Select-String -Path "dist\**\*" -Pattern "@azure/msal-browser"
Select-String -Path "dist\**\*" -Pattern "login.microsoftonline.com"
Select-String -Path "dist\**\*" -Pattern "MsalDataverseAuthProvider"
Select-String -Path "dist\**\*" -Pattern "VITE_TENANT_ID"
Select-String -Path "dist\**\*" -Pattern "user_impersonation"
```

If any of these match, the package has leaked into your production bundle. Review your import patterns.

---

## A Note on Browser Bundle Transparency

Any JavaScript shipped to a browser can be read by anyone with DevTools. Even without sourcemaps:

- Tenant IDs and client IDs are visible if bundled.
- Authentication flows are visible if bundled.

For this reason, keep this package strictly in dev mode, and keep all server-side credentials on a backend that the browser never touches.
