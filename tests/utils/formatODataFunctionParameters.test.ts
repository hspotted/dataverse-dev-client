import { describe, expect, it } from 'vitest'
import { formatODataFunctionParameters } from '../../src/utils/formatODataFunctionParameters.js'

describe('formatODataFunctionParameters', () => {
  it('returns empty parentheses for no parameters', () => {
    expect(formatODataFunctionParameters()).toBe('()')
    expect(formatODataFunctionParameters({})).toBe('()')
  })

  it('formats string parameters with single quotes', () => {
    expect(formatODataFunctionParameters({ Name: 'Alice' })).toBe("(Name='Alice')")
  })

  it('escapes single quotes inside string values', () => {
    expect(formatODataFunctionParameters({ Name: "O'Brien" })).toBe("(Name='O''Brien')")
  })

  it('formats number parameters without quotes', () => {
    expect(formatODataFunctionParameters({ Count: 10 })).toBe('(Count=10)')
  })

  it('formats boolean parameters without quotes', () => {
    expect(formatODataFunctionParameters({ Active: true })).toBe('(Active=true)')
  })

  it('formats mixed parameters', () => {
    expect(formatODataFunctionParameters({ Name: "O'Brien", Count: 10, Active: true })).toBe(
      "(Name='O''Brien',Count=10,Active=true)"
    )
  })
})
