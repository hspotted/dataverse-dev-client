import { describe, expect, it } from 'vitest'
import { createGuidPath } from '../../src/utils/createGuidPath.js'

describe('createGuidPath', () => {
  it('builds a standard OData entity path', () => {
    expect(createGuidPath('accounts', '00000000-0000-0000-0000-000000000001')).toBe(
      'accounts(00000000-0000-0000-0000-000000000001)'
    )
  })

  it('strips curly braces from GUID', () => {
    expect(createGuidPath('contacts', '{00000000-0000-0000-0000-000000000002}')).toBe(
      'contacts(00000000-0000-0000-0000-000000000002)'
    )
  })

  it('trims whitespace from id', () => {
    expect(createGuidPath('leads', '  00000000-0000-0000-0000-000000000003  ')).toBe(
      'leads(00000000-0000-0000-0000-000000000003)'
    )
  })
})
