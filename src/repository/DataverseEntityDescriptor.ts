export interface DataverseEntityDescriptor<TEntity> {
  logicalName: string
  entitySetName: string
  primaryIdAttribute: keyof TEntity & string
  primaryNameAttribute?: keyof TEntity & string
}
