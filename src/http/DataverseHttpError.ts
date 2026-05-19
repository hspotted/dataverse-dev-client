import type { DataverseHttpErrorBody } from './DataverseHttpErrorBody.js'

export class DataverseHttpError extends Error {
  readonly status: number
  readonly statusText: string
  readonly method: string
  readonly url: string
  readonly bodyText: string
  readonly parsedBody?: DataverseHttpErrorBody

  constructor(params: {
    status: number
    statusText: string
    method: string
    url: string
    bodyText: string
    parsedBody?: DataverseHttpErrorBody
  }) {
    const dataverseMessage = params.parsedBody?.error?.message
    const messageLine = dataverseMessage ? `\n${dataverseMessage}` : ''
    super(
      `Dataverse request failed: ${params.status} ${params.statusText}\n${params.method} ${params.url}${messageLine}`
    )
    this.name = 'DataverseHttpError'
    this.status = params.status
    this.statusText = params.statusText
    this.method = params.method
    this.url = params.url
    this.bodyText = params.bodyText
    if (params.parsedBody !== undefined) {
      this.parsedBody = params.parsedBody
    }
  }
}
