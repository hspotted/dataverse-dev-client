import { describe, expect, it } from 'vitest'
import { normalizeDataverseUrl } from '../../src/utils/normalizeDataverseUrl.js'

describe('normalizeDataverseUrl', () => {
  it('converts standard org URL to API host', () => {
    expect(normalizeDataverseUrl('https://myorg.crm4.dynamics.com')).toBe(
      'https://myorg.api.crm4.dynamics.com'
    )
  })

  it('converts standard org URL without region suffix', () => {
    expect(normalizeDataverseUrl('https://myorg.crm.dynamics.com')).toBe(
      'https://myorg.api.crm.dynamics.com'
    )
  })

  it('keeps API host unchanged', () => {
    expect(normalizeDataverseUrl('https://myorg.api.crm4.dynamics.com')).toBe(
      'https://myorg.api.crm4.dynamics.com'
    )
  })

  it('removes trailing slash', () => {
    expect(normalizeDataverseUrl('https://myorg.api.crm4.dynamics.com/')).toBe(
      'https://myorg.api.crm4.dynamics.com'
    )
  })

  it('throws for empty string', () => {
    expect(() => normalizeDataverseUrl('')).toThrow('Dataverse URL must not be empty')
  })

  it('throws for invalid URL', () => {
    expect(() => normalizeDataverseUrl('not-a-url')).toThrow('Invalid Dataverse URL')
  })

  it('does not break sovereign cloud URLs', () => {
    expect(normalizeDataverseUrl('https://myorg.crm.microsoftdynamics.de')).toBe(
      'https://myorg.crm.microsoftdynamics.de'
    )
  })
})
