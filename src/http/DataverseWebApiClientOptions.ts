import type { DataverseAuthProvider } from '../auth/DataverseAuthProvider.js'

export interface DataverseWebApiClientOptions {
  dataverseUrl: string
  authProvider: DataverseAuthProvider
  apiVersion?: 'v9.2'
  defaultHeaders?: Record<string, string>
}
