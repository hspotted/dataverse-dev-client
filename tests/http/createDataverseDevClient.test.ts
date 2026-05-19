import { describe, expect, it } from 'vitest'
import { createDataverseDevClient } from '../../src/factory/createDataverseDevClient.js'

describe('createDataverseDevClient', () => {
  const validOptions = {
    dataverseUrl: 'https://myorg.api.crm4.dynamics.com',
    tenantId: '00000000-0000-0000-0000-000000000001',
    clientId: '00000000-0000-0000-0000-000000000002',
    redirectUri: 'http://localhost:5173'
  }

  it('returns all client components', () => {
    const result = createDataverseDevClient(validOptions)
    expect(result).toHaveProperty('authProvider')
    expect(result).toHaveProperty('webApi')
    expect(result).toHaveProperty('repository')
    expect(result).toHaveProperty('operations')
    expect(result).toHaveProperty('metadata')
    expect(result).toHaveProperty('diagnostics')
  })

  it('throws for missing dataverseUrl', () => {
    expect(() => createDataverseDevClient({ ...validOptions, dataverseUrl: '' })).toThrow(
      /dataverseUrl/
    )
  })

  it('throws for missing tenantId', () => {
    expect(() => createDataverseDevClient({ ...validOptions, tenantId: '' })).toThrow(/tenantId/)
  })

  it('throws for missing clientId', () => {
    expect(() => createDataverseDevClient({ ...validOptions, clientId: '' })).toThrow(/clientId/)
  })

  it('throws for missing redirectUri', () => {
    expect(() => createDataverseDevClient({ ...validOptions, redirectUri: '' })).toThrow(
      /redirectUri/
    )
  })

  it('throws for whitespace-only values', () => {
    expect(() => createDataverseDevClient({ ...validOptions, tenantId: '   ' })).toThrow(/tenantId/)
  })
})
