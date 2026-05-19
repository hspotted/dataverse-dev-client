export interface MsalDataverseAuthProviderOptions {
  dataverseUrl: string
  tenantId: string
  clientId: string
  redirectUri: string
  cacheLocation?: 'sessionStorage' | 'localStorage'
  loginMode?: 'popup' | 'redirect'
}
