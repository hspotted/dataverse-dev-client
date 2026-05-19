import { composePreferHeader } from '../utils/composePreferHeader.js'
import { normalizeDataverseUrl } from '../utils/normalizeDataverseUrl.js'
import { normalizeODataPath } from '../utils/normalizeODataPath.js'
import { safeJsonParse } from '../utils/safeJsonParse.js'
import { DataverseHttpError } from './DataverseHttpError.js'
import type { DataverseHttpErrorBody } from './DataverseHttpErrorBody.js'
import type { DataverseHttpMethod } from './DataverseHttpMethod.js'
import type { DataverseRequestOptions } from './DataverseRequestOptions.js'
import type { DataverseWebApiClientOptions } from './DataverseWebApiClientOptions.js'

export class DataverseWebApiClient {
  private readonly baseUrl: string
  private readonly options: DataverseWebApiClientOptions

  constructor(options: DataverseWebApiClientOptions) {
    this.options = options
    const normalized = normalizeDataverseUrl(options.dataverseUrl)
    const version = options.apiVersion ?? 'v9.2'
    this.baseUrl = `${normalized}/api/data/${version}`
  }

  async get<TResponse>(path: string, options?: DataverseRequestOptions): Promise<TResponse> {
    return this.send<TResponse>('GET', path, undefined, options)
  }

  async post<TResponse>(
    path: string,
    body?: unknown,
    options?: DataverseRequestOptions
  ): Promise<TResponse> {
    return this.send<TResponse>('POST', path, body, options)
  }

  async patch(path: string, body: unknown, options?: DataverseRequestOptions): Promise<void> {
    await this.send<undefined>('PATCH', path, body, options)
  }

  async delete(path: string, options?: DataverseRequestOptions): Promise<void> {
    await this.send<undefined>('DELETE', path, undefined, options)
  }

  async send<TResponse>(
    method: DataverseHttpMethod,
    path: string,
    body?: unknown,
    options?: DataverseRequestOptions
  ): Promise<TResponse> {
    const token = await this.options.authProvider.getAccessToken()
    const url = `${this.baseUrl}/${normalizeODataPath(path)}`

    const headers = this.buildHeaders(token, body, options)

    const response = await fetch(url, {
      method,
      headers,
      ...(body !== undefined && { body: JSON.stringify(body) }),
      ...(options?.signal !== undefined && { signal: options.signal })
    })

    if (response.status === 204) {
      return undefined as unknown as TResponse
    }

    if (!response.ok) {
      const bodyText = await response.text().catch(() => '')
      const parsedBody = safeJsonParse(bodyText) as DataverseHttpErrorBody | undefined
      throw new DataverseHttpError({
        status: response.status,
        statusText: response.statusText,
        method,
        url,
        bodyText,
        ...(parsedBody !== undefined && { parsedBody })
      })
    }

    const text = await response.text()
    if (!text || text.trim() === '') {
      return undefined as unknown as TResponse
    }

    return JSON.parse(text) as TResponse
  }

  private buildHeaders(
    token: string,
    body: unknown,
    options?: DataverseRequestOptions
  ): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
      ...this.options.defaultHeaders
    }

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json; charset=utf-8'
    }

    const prefer = composePreferHeader({
      ...(options?.prefer !== undefined && { prefer: options.prefer }),
      ...(options?.includeAnnotations !== undefined && {
        includeAnnotations: options.includeAnnotations
      }),
      ...(options?.maxPageSize !== undefined && { maxPageSize: options.maxPageSize })
    })

    if (prefer !== undefined) {
      headers.Prefer = prefer
    }

    if (options?.headers) {
      Object.assign(headers, options.headers)
    }

    return headers
  }
}
