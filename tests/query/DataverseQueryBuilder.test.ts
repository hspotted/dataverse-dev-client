import { describe, expect, it } from 'vitest'
import { DataverseQueryBuilder } from '../../src/query/DataverseQueryBuilder.js'

describe('DataverseQueryBuilder', () => {
  it('returns empty string when no options set', () => {
    expect(new DataverseQueryBuilder().build()).toBe('')
  })

  it('builds $select', () => {
    const query = new DataverseQueryBuilder().select(['name', 'emailaddress1']).build()
    expect(query).toContain('$select=name%2Cemailaddress1')
  })

  it('builds $filter', () => {
    const query = new DataverseQueryBuilder().filter('statecode eq 0').build()
    expect(query).toContain('$filter=statecode+eq+0')
  })

  it('builds $top', () => {
    const query = new DataverseQueryBuilder().top(5).build()
    expect(query).toContain('$top=5')
  })

  it('builds $orderby with direction', () => {
    const query = new DataverseQueryBuilder()
      .orderBy([{ column: 'createdon', direction: 'desc' }])
      .build()
    expect(query).toContain('$orderby=createdon+desc')
  })

  it('builds $orderby without direction', () => {
    const query = new DataverseQueryBuilder().orderBy([{ column: 'name' }]).build()
    expect(query).toContain('$orderby=name')
  })

  it('builds $expand', () => {
    const query = new DataverseQueryBuilder().expand(['primarycontactid']).build()
    expect(query).toContain('$expand=primarycontactid')
  })

  it('starts query string with ?', () => {
    const query = new DataverseQueryBuilder().select(['name']).build()
    expect(query.startsWith('?')).toBe(true)
  })

  it('does not double prefix ?', () => {
    const query = new DataverseQueryBuilder().select(['name']).build()
    expect(query.indexOf('?')).toBe(0)
    expect(query.split('?').length - 1).toBe(1)
  })
})
