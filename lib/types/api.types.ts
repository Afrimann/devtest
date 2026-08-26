export interface ApiResponse<T = unknown> {
  data: T
  message?: string
}

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly error?: string,
    public readonly code?: string,
    // True only when `message` came from the backend itself, not a synthesized "Request failed with status N" — getErrorMessage checks this.
    public readonly hasServerMessage: boolean = false,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}
