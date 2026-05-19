export interface DataverseAuthProvider {
  getAccessToken(): Promise<string>
}
