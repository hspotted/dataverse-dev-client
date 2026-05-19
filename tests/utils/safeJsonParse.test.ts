import { describe, expect, it } from 'vitest'
import { safeJsonParse } from '../../src/utils/safeJsonParse.js'

describe('safeJsonParse', () => {
  it('parses valid JSON', () => {
    expect(safeJsonParse<{ key: string }>('{"key":"value"}')).toEqual({
      key: 'value'
    })
  })

  it('returns undefined for empty string', () => {
    expect(safeJsonParse('')).toBeUndefined()
  })

  it('returns undefined for whitespace', () => {
    expect(safeJsonParse('   ')).toBeUndefined()
  })

  it('returns undefined for invalid JSON', () => {
    expect(safeJsonParse('{invalid}')).toBeUndefined()
  })
})
