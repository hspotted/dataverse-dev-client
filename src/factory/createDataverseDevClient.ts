import { MsalDataverseAuthProvider } from '../auth/MsalDataverseAuthProvider.js'
import { DataverseDiagnostics } from '../diagnostics/DataverseDiagnostics.js'
import { DataverseWebApiClient } from '../http/DataverseWebApiClient.js'
import { DataverseMetadataClient } from '../metadata/DataverseMetadataClient.js'
import { DataverseOperationClient } from '../operations/DataverseOperationClient.js'
import { DataverseRepository } from '../repository/DataverseRepository.js'
import type { CreateDataverseDevClientOptions } from './CreateDataverseDevClientOptions.js'

export function createDataverseDevClient(options: CreateDataverseDevClientOptions): {
  authProvider: MsalDataverseAuthProvider
  webApi: DataverseWebApiClient
  repository: DataverseRepository
  operations: DataverseOperationClient
  metadata: DataverseMetadataClient
  diagnostics: DataverseDiagnostics
} {
  validateOptions(options)

  const authProvider = new MsalDataverseAuthProvider({
    dataverseUrl: options.dataverseUrl,
    tenantId: options.tenantId,
    clientId: options.clientId,
    redirectUri: options.redirectUri,
    ...(options.cacheLocation !== undefined && { cacheLocation: options.cacheLocation }),
    ...(options.loginMode !== undefined && { loginMode: options.loginMode })
  })

  const webApi = new DataverseWebApiClient({
    dataverseUrl: options.dataverseUrl,
    authProvider,
    ...(options.apiVersion !== undefined && { apiVersion: options.apiVersion })
  })

  const repository = new DataverseRepository(webApi)
  const operations = new DataverseOperationClient(webApi)
  const metadata = new DataverseMetadataClient(webApi)
  const diagnostics = new DataverseDiagnostics(webApi)

  return { authProvider, webApi, repository, operations, metadata, diagnostics }
}

function validateOptions(options: CreateDataverseDevClientOptions): void {
  const required: (keyof CreateDataverseDevClientOptions)[] = [
    'dataverseUrl',
    'tenantId',
    'clientId',
    'redirectUri'
  ]

  for (const key of required) {
    const value = options[key]
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      throw new Error(`createDataverseDevClient: "${key}" is required and must not be empty.`)
    }
  }
}
