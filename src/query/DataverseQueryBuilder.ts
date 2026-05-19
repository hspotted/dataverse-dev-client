import type { DataverseFilter } from './DataverseFilter.js'
import type { DataverseOrderBy } from './DataverseOrderBy.js'

export class DataverseQueryBuilder {
  private selectColumns: string[] = []
  private filterExpression: DataverseFilter | undefined
  private orderByColumns: DataverseOrderBy[] = []
  private topCount: number | undefined
  private expandItems: string[] = []

  select(columns: string[]): this {
    this.selectColumns = columns
    return this
  }

  filter(expression: DataverseFilter): this {
    this.filterExpression = expression
    return this
  }

  orderBy(columns: DataverseOrderBy[]): this {
    this.orderByColumns = columns
    return this
  }

  top(count: number): this {
    this.topCount = count
    return this
  }

  expand(items: string[]): this {
    this.expandItems = items
    return this
  }

  build(): string {
    const params = new URLSearchParams()

    if (this.selectColumns.length > 0) {
      params.set('$select', this.selectColumns.join(','))
    }

    if (this.filterExpression) {
      params.set('$filter', this.filterExpression)
    }

    if (this.orderByColumns.length > 0) {
      const orderBy = this.orderByColumns
        .map((o) => (o.direction ? `${o.column} ${o.direction}` : o.column))
        .join(',')
      params.set('$orderby', orderBy)
    }

    if (this.topCount !== undefined) {
      params.set('$top', String(this.topCount))
    }

    if (this.expandItems.length > 0) {
      params.set('$expand', this.expandItems.join(','))
    }

    const query = params.toString().replaceAll('%24', '$')
    return query ? `?${query}` : ''
  }
}
