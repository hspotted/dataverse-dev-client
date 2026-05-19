import { describe, expect, it } from 'vitest'
import { normalizeODataPath } from '../../src/utils/normalizeODataPath.js'

describe('normalizeODataPath', () => {
  it('removes leading slash', () => {
    expect(normalizeODataPath('/accounts')).toBe('accounts')
  })

  it('removes trailing slash', () => {
    expect(normalizeODataPath('accounts/')).toBe('accounts')
  })

  it('removes multiple leading slashes', () => {
    expect(normalizeODataPath('///accounts')).toBe('accounts')
  })

  it('trims surrounding whitespace', () => {
    expect(normalizeODataPath('  accounts  ')).toBe('accounts')
  })

  it('keeps path with query intact', () => {
    expect(normalizeODataPath('/accounts?$select=name')).toBe('accounts?$select=name')
  })

  it('returns empty string for just slashes', () => {
    expect(normalizeODataPath('//')).toBe('')
  })
})
