export interface EntityDefinitionDto {
  LogicalName: string
  EntitySetName: string
  PrimaryIdAttribute: string
  PrimaryNameAttribute?: string
  DisplayName?: unknown
  DisplayCollectionName?: unknown
}
