import { describe, expect, it, vi } from 'vitest'
import type { DataverseWebApiClient } from '../../src/http/DataverseWebApiClient.js'
import type { DataverseEntityDescriptor } from '../../src/repository/DataverseEntityDescriptor.js'
import { DataverseRepository } from '../../src/repository/DataverseRepository.js'

interface Account {
  accountid: string
  name: string
}

const accountDescriptor: DataverseEntityDescriptor<Account> = {
  logicalName: 'account',
  entitySetName: 'accounts',
  primaryIdAttribute: 'accountid',
  primaryNameAttribute: 'name'
}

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

describe('DataverseRepository', () => {
  it('retrieve calls get with correct path', async () => {
    const id = '00000000-0000-0000-0000-000000000001'
    const getMock = vi.fn().mockResolvedValue({ accountid: id, name: 'Test' })
    const client = makeClient({ get: getMock })
    const repo = new DataverseRepository(client)

    await repo.retrieve(accountDescriptor, id, { select: ['name'] })

    expect(getMock).toHaveBeenCalledWith(`accounts(${id})?$select=name`)
  })

  it('retrieveMultiple calls get and returns value array', async () => {
    const getMock = vi.fn().mockResolvedValue({ value: [{ accountid: '1', name: 'A' }] })
    const client = makeClient({ get: getMock })
    const repo = new DataverseRepository(client)

    const result = await repo.retrieveMultiple(accountDescriptor, { select: ['name'] })

    expect(getMock).toHaveBeenCalledWith('accounts?$select=name', {
      includeAnnotations: undefined,
      maxPageSize: undefined
    })
    expect(result).toEqual([{ accountid: '1', name: 'A' }])
  })

  it('retrieveMultiplePage returns nextLink', async () => {
    const nextLink = 'https://org/api/data/v9.2/accounts?$skiptoken=x'
    const getMock = vi.fn().mockResolvedValue({
      value: [],
      '@odata.nextLink': nextLink
    })
    const client = makeClient({ get: getMock })
    const repo = new DataverseRepository(client)

    const result = await repo.retrieveMultiplePage(accountDescriptor)
    expect(result.nextLink).toBe(nextLink)
  })

  it('update calls patch with guid path', async () => {
    const patchMock = vi.fn().mockResolvedValue(undefined)
    const client = makeClient({ patch: patchMock })
    const repo = new DataverseRepository(client)

    await repo.update(accountDescriptor, '00000000-0000-0000-0000-000000000002', {
      name: 'Updated'
    })

    expect(patchMock).toHaveBeenCalledWith('accounts(00000000-0000-0000-0000-000000000002)', {
      name: 'Updated'
    })
  })

  it('delete calls client delete with guid path', async () => {
    const deleteMock = vi.fn().mockResolvedValue(undefined)
    const client = makeClient({ delete: deleteMock })
    const repo = new DataverseRepository(client)

    await repo.delete(accountDescriptor, '00000000-0000-0000-0000-000000000003')

    expect(deleteMock).toHaveBeenCalledWith('accounts(00000000-0000-0000-0000-000000000003)')
  })
})
