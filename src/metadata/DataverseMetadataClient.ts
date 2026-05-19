import type { DataverseWebApiClient } from '../http/DataverseWebApiClient.js'
import type { AttributeDefinitionDto } from './AttributeDefinitionDto.js'
import type { EntityDefinitionDto } from './EntityDefinitionDto.js'

const ENTITY_SELECT =
  'LogicalName,EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute,DisplayName,DisplayCollectionName'

const ATTRIBUTE_SELECT = 'LogicalName,SchemaName,AttributeType,RequiredLevel,DisplayName'

export class DataverseMetadataClient {
  constructor(private readonly client: DataverseWebApiClient) {}

  async getEntityDefinition(logicalName: string): Promise<EntityDefinitionDto> {
    const path = `EntityDefinitions(LogicalName='${logicalName}')?$select=${ENTITY_SELECT}`
    return this.client.get<EntityDefinitionDto>(path)
  }

  async getEntityDefinitions(): Promise<EntityDefinitionDto[]> {
    const path = `EntityDefinitions?$select=${ENTITY_SELECT}`
    const response = await this.client.get<{ value: EntityDefinitionDto[] }>(path)
    return response.value
  }

  async getAttributes(logicalName: string): Promise<AttributeDefinitionDto[]> {
    const path = `EntityDefinitions(LogicalName='${logicalName}')/Attributes?$select=${ATTRIBUTE_SELECT}`
    const response = await this.client.get<{
      value: AttributeDefinitionDto[]
    }>(path)
    return response.value
  }
}
