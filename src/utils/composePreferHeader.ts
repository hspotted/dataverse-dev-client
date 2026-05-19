export function composePreferHeader(options: {
  prefer?: string[]
  includeAnnotations?: boolean
  maxPageSize?: number
}): string | undefined {
  const parts: string[] = []

  if (options.includeAnnotations === true) {
    parts.push(`odata.include-annotations="*"`)
  }

  if (options.maxPageSize !== undefined && options.maxPageSize > 0) {
    parts.push(`odata.maxpagesize=${options.maxPageSize}`)
  }

  if (options.prefer) {
    parts.push(...options.prefer)
  }

  if (parts.length === 0) {
    return undefined
  }

  return parts.join(',')
}
