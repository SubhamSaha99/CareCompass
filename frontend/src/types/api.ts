export interface APIErrorPayload {
  code: string
}

export interface APIResponse<T> {
  success: boolean
  message: string
  data?: T
  error?: APIErrorPayload
}
