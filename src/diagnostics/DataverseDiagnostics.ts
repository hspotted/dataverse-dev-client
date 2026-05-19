import { DataverseHttpError } from '../http/DataverseHttpError.js'
import type { DataverseWebApiClient } from '../http/DataverseWebApiClient.js'

interface WhoAmIResponse {
  BusinessUnitId: string
  UserId: string
  OrganizationId: string
}

export class DataverseDiagnostics {
  constructor(private readonly client: DataverseWebApiClient) {}

  async whoAmI(): Promise<WhoAmIResponse> {
    return this.client.get<WhoAmIResponse>('WhoAmI')
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.whoAmI()
      return true
    } catch (error) {
      if (error instanceof DataverseHttpError) {
        return false
      }
      if (error instanceof TypeError) {
        return false
      }
      throw error
    }
  }
}
