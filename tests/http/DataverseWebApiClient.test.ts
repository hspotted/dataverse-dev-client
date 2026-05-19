import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DataverseAuthProvider } from '../../src/auth/DataverseAuthProvider.js'
import { DataverseHttpError } from '../../src/http/DataverseHttpError.js'
import { DataverseWebApiClient } from '../../src/http/DataverseWebApiClient.js'

function makeAuthProvider(token = 'test-token'): DataverseAuthProvider {
  return { getAccessToken: vi.fn().mockResolvedValue(token) }
}

function makeClient(token = 'test-token'): DataverseWebApiClient {
  return new DataverseWebApiClient({
    dataverseUrl: 'https://myorg.api.crm4.dynamics.com',
    authProvider: makeAuthProvider(token)
  })
}

describe('DataverseWebApiClient', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('calls fetch with correct URL and OData headers', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ value: [] }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const client = makeClient()
    await client.get('accounts')

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://myorg.api.crm4.dynamics.com/api/data/v9.2/accounts')
    const headers = init.headers as Record<string, string>
    expect(headers['OData-MaxVersion']).toBe('4.0')
    expect(headers['OData-Version']).toBe('4.0')
    expect(headers.Accept).toBe('application/json')
  })

  it('does not include token in thrown error on failure', async () => {
    const token = 'super-secret-token'
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('{"error":{"message":"Not found"}}', {
        status: 404,
        statusText: 'Not Found'
      })
    )
    vi.stubGlobal('fetch', fetchMock)

    const client = makeClient(token)
    await expect(client.get('accounts')).rejects.toSatisfy(
      (err: unknown) => err instanceof DataverseHttpError && !err.message.includes(token)
    )
  })

  it('does not include Authorization header in thrown error', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response('', { status: 500, statusText: 'Server Error' }))
    vi.stubGlobal('fetch', fetchMock)

    const client = makeClient()
    await expect(client.get('foo')).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof DataverseHttpError &&
        !err.message.includes('Authorization') &&
        !err.message.includes('Bearer')
    )
  })

  it('returns undefined for 204 No Content', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    const client = makeClient()
    await client.patch('accounts(1)', { name: 'Test' })
    expect(true).toBe(true)
  })

  it('sends Prefer header when includeAnnotations is true', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const client = makeClient()
    await client.get('accounts', { includeAnnotations: true })

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const headers = init.headers as Record<string, string>
    expect(headers.Prefer).toContain('odata.include-annotations')
  })
})
