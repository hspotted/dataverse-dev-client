# Consumer Integration Guide — @hspotted/dataverse-dev-client

## Installing

Install as a **devDependency**:

```sh
npm install --save-dev @hspotted/dataverse-dev-client
```

> This package must never be added as a regular `dependency`. It must never be bundled into production.

---

## Environment Files

Create `.env.dataverse` for local Dataverse development:

```env
VITE_APP_RUNTIME=dataverse
VITE_DATAVERSE_URL=https://yourorg.api.crm4.dynamics.com
VITE_TENANT_ID=00000000-0000-0000-0000-000000000000
VITE_CLIENT_ID=00000000-0000-0000-0000-000000000000
VITE_REDIRECT_URI=http://localhost:5173
```

Create `.env.production`:

```env
VITE_APP_RUNTIME=dynamics
```

> ⚠️ Never commit real tenant IDs or client IDs to source control. Add `.env.dataverse` to `.gitignore`.

---

## Vite Scripts

```json
{
  "scripts": {
    "dev:mock": "vite --mode development",
    "dev:dataverse": "vite --mode dataverse",
    "build": "vite build --mode production"
  }
}
```

---

## Service Factory Pattern

Define an interface that all runtime implementations satisfy:

```ts
// src/services/AppServices.ts
export interface AppServices {
  accounts: AccountService;
  contacts: ContactService;
}
```

Implement per runtime:

```ts
// src/services/createLocalDataverseServices.ts
export async function createLocalDataverseServices() {
  if (!import.meta.env.DEV) {
    throw new Error(
      "Local Dataverse services can only be created in development mode.",
    );
  }

  const { createDataverseDevClient } =
    await import("@hspotted/dataverse-dev-client");

  const client = createDataverseDevClient({
    dataverseUrl: import.meta.env.VITE_DATAVERSE_URL,
    tenantId: import.meta.env.VITE_TENANT_ID,
    clientId: import.meta.env.VITE_CLIENT_ID,
    redirectUri: import.meta.env.VITE_REDIRECT_URI,
  });

  return {
    accounts: new AccountService(client.repository),
    contacts: new ContactService(client.repository),
  };
}
```

---

## Runtime Selector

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

## Initializing in Your App

```ts
// src/main.ts
import { createServices } from "./services/index.js";

const services = await createServices();
// pass services to your app...
```

---

## Entity Descriptor Pattern

Define descriptors alongside your entity types:

```ts
import type { DataverseEntityDescriptor } from "@hspotted/dataverse-dev-client";

export type Account = {
  accountid: string;
  name: string;
  emailaddress1?: string;
};

export const AccountDescriptor: DataverseEntityDescriptor<Account> = {
  logicalName: "account",
  entitySetName: "accounts",
  primaryIdAttribute: "accountid",
  primaryNameAttribute: "name",
};
```

Usage:

```ts
const accounts = await client.repository.retrieveMultiple(AccountDescriptor, {
  select: ["accountid", "name"],
  filter: "statecode eq 0",
  top: 50,
});
```

---

## Running Diagnostics

```ts
const result = await client.diagnostics.whoAmI();
console.log("Signed in as user:", result.UserId);

const ok = await client.diagnostics.testConnection();
console.log("Connection ok:", ok);
```
