import {
  type AccountInfo,
  InteractionRequiredAuthError,
  PublicClientApplication
} from '@azure/msal-browser'
import { normalizeDataverseUrl } from '../utils/normalizeDataverseUrl.js'
import type { DataverseAuthProvider } from './DataverseAuthProvider.js'
import type { MsalDataverseAuthProviderOptions } from './MsalDataverseAuthProviderOptions.js'

export class MsalDataverseAuthProvider implements DataverseAuthProvider {
  private readonly pca: PublicClientApplication
  private readonly scope: string
  private readonly loginMode: 'popup' | 'redirect'
  private initialized = false

  constructor(options: MsalDataverseAuthProviderOptions) {
    validateOptions(options)

    const normalizedUrl = normalizeDataverseUrl(options.dataverseUrl)
    this.scope = `${normalizedUrl}/user_impersonation`
    this.loginMode = options.loginMode ?? 'popup'

    this.pca = new PublicClientApplication({
      auth: {
        clientId: options.clientId,
        authority: `https://login.microsoftonline.com/${options.tenantId}`,
        redirectUri: options.redirectUri
      },
      cache: {
        cacheLocation: options.cacheLocation ?? 'sessionStorage',
        storeAuthStateInCookie: false
      }
    })
  }

  async getAccessToken(): Promise<string> {
    await this.ensureInitialized()

    const account = this.getActiveAccount()

    if (account) {
      try {
        const result = await this.pca.acquireTokenSilent({
          scopes: [this.scope],
          account
        })
        return result.accessToken
      } catch (error) {
        if (!(error instanceof InteractionRequiredAuthError)) {
          throw error
        }
      }
    }

    return this.acquireTokenInteractive()
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) return
    await this.pca.initialize()
    await this.pca.handleRedirectPromise()
    this.initialized = true
  }

  private getActiveAccount(): AccountInfo | null {
    const active = this.pca.getActiveAccount()
    if (active) return active

    const accounts = this.pca.getAllAccounts()
    if (accounts.length === 1 && accounts[0]) {
      this.pca.setActiveAccount(accounts[0])
      return accounts[0]
    }

    return null
  }

  private async acquireTokenInteractive(): Promise<string> {
    if (this.loginMode === 'redirect') {
      await this.pca.acquireTokenRedirect({ scopes: [this.scope] })
      throw new Error('Redirect initiated. Authentication will complete after the redirect.')
    }

    const result = await this.pca.acquireTokenPopup({ scopes: [this.scope] })

    this.pca.setActiveAccount(result.account)

    return result.accessToken
  }
}

function validateOptions(options: MsalDataverseAuthProviderOptions): void {
  const required: (keyof MsalDataverseAuthProviderOptions)[] = [
    'dataverseUrl',
    'tenantId',
    'clientId',
    'redirectUri'
  ]

  for (const key of required) {
    const value = options[key]
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      throw new Error(`MsalDataverseAuthProvider: "${key}" is required and must not be empty.`)
    }
  }
}
