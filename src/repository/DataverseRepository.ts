import type { DataverseWebApiClient } from '../http/DataverseWebApiClient.js'
import { createGuidPath } from '../utils/createGuidPath.js'
import type { DataverseEntityDescriptor } from './DataverseEntityDescriptor.js'
import type { RetrieveMultipleOptions } from './RetrieveMultipleOptions.js'
import type { RetrieveMultipleResponse } from './RetrieveMultipleResponse.js'

export class DataverseRepository {
  constructor(private readonly client: DataverseWebApiClient) {}

  async retrieve<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    id: string,
    options?: Pick<RetrieveMultipleOptions<TEntity>, 'select' | 'expand'>
  ): Promise<TEntity> {
    const path = buildSinglePath(entity.entitySetName, id, options)
    return this.client.get<TEntity>(path)
  }

  async retrieveMultiple<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    options?: RetrieveMultipleOptions<TEntity>
  ): Promise<TEntity[]> {
    const response = await this.retrieveMultiplePage<TEntity>(entity, options)
    return response.value
  }

  async retrieveMultiplePage<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    options?: RetrieveMultipleOptions<TEntity>
  ): Promise<RetrieveMultipleResponse<TEntity>> {
    const path = buildCollectionPath(entity.entitySetName, options)
    const response = await this.client.get<{
      value: TEntity[]
      '@odata.nextLink'?: string
    }>(path, {
      ...(options?.includeAnnotations !== undefined && {
        includeAnnotations: options.includeAnnotations
      }),
      ...(options?.maxPageSize !== undefined && { maxPageSize: options.maxPageSize })
    })
    return {
      value: response.value,
      ...(response['@odata.nextLink'] !== undefined && { nextLink: response['@odata.nextLink'] })
    }
  }

  async create<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    payload: Partial<TEntity>
  ): Promise<void> {
    await this.client.send<undefined>('POST', entity.entitySetName, payload, {
      headers: { Prefer: 'return=minimal' }
    })
  }

  async createAndReturn<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    payload: Partial<TEntity>,
    options?: Pick<RetrieveMultipleOptions<TEntity>, 'select' | 'expand'>
  ): Promise<TEntity> {
    const selectParam =
      options?.select && options.select.length > 0 ? `?$select=${options.select.join(',')}` : ''
    return this.client.post<TEntity>(`${entity.entitySetName}${selectParam}`, payload, {
      headers: { Prefer: 'return=representation' }
    })
  }

  async update<TEntity>(
    entity: DataverseEntityDescriptor<TEntity>,
    id: string,
    payload: Partial<TEntity>
  ): Promise<void> {
    const path = createGuidPath(entity.entitySetName, id)
    await this.client.patch(path, payload)
  }

  async delete<TEntity>(entity: DataverseEntityDescriptor<TEntity>, id: string): Promise<void> {
    const path = createGuidPath(entity.entitySetName, id)
    await this.client.delete(path)
  }
}

function buildSinglePath<TEntity>(
  entitySetName: string,
  id: string,
  options?: Pick<RetrieveMultipleOptions<TEntity>, 'select' | 'expand'>
): string {
  const base = createGuidPath(entitySetName, id)
  const params = new URLSearchParams()

  if (options?.select && options.select.length > 0) {
    params.set('$select', options.select.join(','))
  }
  if (options?.expand && options.expand.length > 0) {
    params.set('$expand', options.expand.join(','))
  }

  const query = params.toString().replaceAll('%24', '$')
  return query ? `${base}?${query}` : base
}

function buildCollectionPath<TEntity>(
  entitySetName: string,
  options?: RetrieveMultipleOptions<TEntity>
): string {
  const params = new URLSearchParams()

  if (options?.select && options.select.length > 0) {
    params.set('$select', options.select.join(','))
  }
  if (options?.filter) {
    params.set('$filter', options.filter)
  }
  if (options?.orderBy && options.orderBy.length > 0) {
    params.set('$orderby', options.orderBy.join(','))
  }
  if (options?.top !== undefined) {
    params.set('$top', String(options.top))
  }
  if (options?.expand && options.expand.length > 0) {
    params.set('$expand', options.expand.join(','))
  }

  const query = params.toString().replaceAll('%24', '$')
  return query ? `${entitySetName}?${query}` : entitySetName
}
