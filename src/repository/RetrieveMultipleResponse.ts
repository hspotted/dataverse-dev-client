export interface RetrieveMultipleResponse<TEntity> {
  value: TEntity[]
  nextLink?: string
}
