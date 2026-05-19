export function formatODataFunctionParameters(
  parameters?: Record<string, string | number | boolean>
): string {
  if (!parameters || Object.keys(parameters).length === 0) {
    return '()'
  }

  const parts = Object.entries(parameters).map(([key, value]) => {
    if (typeof value === 'string') {
      const escaped = value.replace(/'/g, "''")
      return `${key}='${escaped}'`
    }
    return `${key}=${String(value)}`
  })

  return `(${parts.join(',')})`
}
