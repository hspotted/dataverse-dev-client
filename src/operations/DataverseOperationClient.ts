import type { DataverseWebApiClient } from '../http/DataverseWebApiClient.js'
import { createGuidPath } from '../utils/createGuidPath.js'
import { formatODataFunctionParameters } from '../utils/formatODataFunctionParameters.js'

const CRM_NAMESPACE = 'Microsoft.Dynamics.CRM'

export class DataverseOperationClient {
  constructor(private readonly client: DataverseWebApiClient) {}

  async executeUnboundAction<TResponse>(actionName: string, payload?: unknown): Promise<TResponse> {
    return this.client.post<TResponse>(actionName, payload)
  }

  async executeBoundAction<TResponse>(
    entitySetName: string,
    id: string,
    actionName: string,
    payload?: unknown
  ): Promise<TResponse> {
    const base = createGuidPath(entitySetName, id)
    const path = `${base}/${CRM_NAMESPACE}.${actionName}`
    return this.client.post<TResponse>(path, payload)
  }

  async executeUnboundFunction<TResponse>(
    functionName: string,
    parameters?: Record<string, string | number | boolean>
  ): Promise<TResponse> {
    const params = formatODataFunctionParameters(parameters)
    return this.client.get<TResponse>(`${functionName}${params}`)
  }

  async executeBoundFunction<TResponse>(
    entitySetName: string,
    id: string,
    functionName: string,
    parameters?: Record<string, string | number | boolean>
  ): Promise<TResponse> {
    const base = createGuidPath(entitySetName, id)
    const params = formatODataFunctionParameters(parameters)
    const path = `${base}/${CRM_NAMESPACE}.${functionName}${params}`
    return this.client.get<TResponse>(path)
  }
}
