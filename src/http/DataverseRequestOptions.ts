export interface DataverseRequestOptions {
  headers?: Record<string, string>
  signal?: AbortSignal
  prefer?: string[]
  includeAnnotations?: boolean
  maxPageSize?: number
}
