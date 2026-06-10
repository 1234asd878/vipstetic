export const Role = {
  CLIENT: "CLIENT",
  PROFESSIONAL: "PROFESSIONAL",
  ADMIN: "ADMIN",
} as const

export type Role = (typeof Role)[keyof typeof Role]

export const ServiceType = {
  QUICK_WASH: "QUICK_WASH",
  COMPLETE_WASH: "COMPLETE_WASH",
  FULL_DETAILING: "FULL_DETAILING",
} as const

export type ServiceType = (typeof ServiceType)[keyof typeof ServiceType]

export const RequestType = {
  EXPRESS: "EXPRESS",
  SCHEDULED: "SCHEDULED",
} as const

export type RequestType = (typeof RequestType)[keyof typeof RequestType]

export const RequestStatus = {
  RESERVED: "RESERVED",
  LOCATED: "LOCATED",
  STARTED: "STARTED",
  FINISHED: "FINISHED",
  CANCELLED: "CANCELLED",
} as const

export type RequestStatus = (typeof RequestStatus)[keyof typeof RequestStatus]

export interface UserPayload {
  id: string
  email: string
  role: Role
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface NearbyQuery extends PaginationParams {
  latitude: number
  longitude: number
  radiusKm?: number
  serviceType?: ServiceType
}
