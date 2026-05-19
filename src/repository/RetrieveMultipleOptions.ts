export interface RetrieveMultipleOptions<TEntity> {
  select?: (keyof TEntity & string)[]
  filter?: string
  orderBy?: string[]
  top?: number
  expand?: string[]
  includeAnnotations?: boolean
  maxPageSize?: number
}
