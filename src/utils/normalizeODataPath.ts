export function normalizeODataPath(path: string): string {
  return path.trim().replace(/^\/+/, '').replace(/\/+$/, '')
}
