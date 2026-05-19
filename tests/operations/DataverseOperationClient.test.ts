import { describe, expect, it, vi } from 'vitest'
import type { DataverseWebApiClient } from '../../src/http/DataverseWebApiClient.js'
import { DataverseOperationClient } from '../../src/operations/DataverseOperationClient.js'

function makeClient(overrides: Partial<DataverseWebApiClient> = {}): DataverseWebApiClient {
  return {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    send: vi.fn(),
    ...overrides
  } as unknown as DataverseWebApiClient
}

describe('DataverseOperationClient', () => {
  it('executeUnboundAction calls post with action name', async () => {
    const postMock = vi.fn().mockResolvedValue({})
    const client = makeClient({ post: postMock })
    const ops = new DataverseOperationClient(client)

    await ops.executeUnboundAction('my_CustomAction', { Key: 'Val' })

    expect(postMock).toHaveBeenCalledWith('my_CustomAction', { Key: 'Val' })
  })

  it('executeBoundAction builds correct path with CRM namespace', async () => {
    const postMock = vi.fn().mockResolvedValue({})
    const client = makeClient({ post: postMock })
    const ops = new DataverseOperationClient(client)

    await ops.executeBoundAction('accounts', '00000000-0000-0000-0000-000000000001', 'SendEmail')

    expect(postMock).toHaveBeenCalledWith(
      'accounts(00000000-0000-0000-0000-000000000001)/Microsoft.Dynamics.CRM.SendEmail',
      undefined
    )
  })

  it('executeUnboundFunction builds path with parameters', async () => {
    const getMock = vi.fn().mockResolvedValue({})
    const client = makeClient({ get: getMock })
    const ops = new DataverseOperationClient(client)

    await ops.executeUnboundFunction('WhoAmI')

    expect(getMock).toHaveBeenCalledWith('WhoAmI()')
  })

  it('executeBoundFunction builds path with namespace and params', async () => {
    const getMock = vi.fn().mockResolvedValue({})
    const client = makeClient({ get: getMock })
    const ops = new DataverseOperationClient(client)

    await ops.executeBoundFunction(
      'accounts',
      '00000000-0000-0000-0000-000000000001',
      'CalculateRollupField',
      { FieldName: 'revenue' }
    )

    expect(getMock).toHaveBeenCalledWith(
      "accounts(00000000-0000-0000-0000-000000000001)/Microsoft.Dynamics.CRM.CalculateRollupField(FieldName='revenue')"
    )
  })
})
