export function normalizeDataverseUrl(url: string): string {
  if (!url || url.trim() === '') {
    throw new Error('Dataverse URL must not be empty.')
  }

  const trimmed = url.trim().replace(/\/+$/, '')

  try {
    const parsed = new URL(trimmed)
    const host = parsed.hostname.toLowerCase()

    // Convert org.crm4.dynamics.com -> org.api.crm4.dynamics.com
    const standardMatch = /^([^.]+)\.(crm\d*\.dynamics\.com)$/.exec(host)
    if (standardMatch) {
      const org = standardMatch[1]
      const suffix = standardMatch[2]
      if (org && suffix) {
        return `${parsed.protocol}//${org}.api.${suffix}`
      }
    }

    // Already an API host or sovereign cloud — keep as-is
    return `${parsed.protocol}//${parsed.host}`
  } catch {
    throw new Error(`Invalid Dataverse URL: "${url}".`)
  }
}
