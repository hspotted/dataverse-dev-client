export interface DataverseHttpErrorBody {
  error?: {
    code?: string
    message?: string
    innererror?: unknown
  }
}
