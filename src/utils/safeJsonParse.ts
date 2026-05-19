export function safeJsonParse(text: string): unknown {
  if (!text || text.trim() === '') {
    return undefined
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    return undefined
  }
}
