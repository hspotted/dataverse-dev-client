export function createGuidPath(entitySetName: string, id: string): string {
  const cleanId = id.trim().replace(/^\{|\}$/g, '')
  return `${entitySetName}(${cleanId})`
}
