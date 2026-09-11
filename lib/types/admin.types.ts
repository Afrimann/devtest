export interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  createdAt: string
  updatedAt: string
}

export interface AdminAuthRequest {
  email: string
  password: string
}

export interface AdminAuthResponse {
  success: boolean
  data: AdminUser
  token: string
}

export interface AdminSignoutResponse {
  success: boolean
  message: string
}

export interface WaitlistContact {
  id: string
  fullName: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface WaitlistQueryParams {
  page?: number
  limit?: number
  search?: string
}

export interface WaitlistListResponse {
  success: boolean
  data: WaitlistContact[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
