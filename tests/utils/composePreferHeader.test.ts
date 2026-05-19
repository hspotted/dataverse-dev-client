import { describe, expect, it } from 'vitest'
import { composePreferHeader } from '../../src/utils/composePreferHeader.js'

describe('composePreferHeader', () => {
  it('returns undefined for empty options', () => {
    expect(composePreferHeader({})).toBeUndefined()
  })

  it('returns annotation preference', () => {
    expect(composePreferHeader({ includeAnnotations: true })).toBe(`odata.include-annotations="*"`)
  })

  it('returns maxpagesize preference', () => {
    expect(composePreferHeader({ maxPageSize: 50 })).toBe('odata.maxpagesize=50')
  })

  it('returns custom prefer values', () => {
    expect(composePreferHeader({ prefer: ['return=representation'] })).toBe('return=representation')
  })

  it('combines all preferences', () => {
    expect(
      composePreferHeader({
        includeAnnotations: true,
        maxPageSize: 25,
        prefer: ['return=representation']
      })
    ).toBe(`odata.include-annotations="*",odata.maxpagesize=25,return=representation`)
  })

  it('ignores zero maxPageSize', () => {
    expect(composePreferHeader({ maxPageSize: 0 })).toBeUndefined()
  })
})
