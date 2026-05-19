export interface CreateDataverseDevClientOptions {
  dataverseUrl: string
  tenantId: string
  clientId: string
  redirectUri: string
  apiVersion?: 'v9.2'
  cacheLocation?: 'sessionStorage' | 'localStorage'
  loginMode?: 'popup' | 'redirect'
}
