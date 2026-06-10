import { z } from "zod"
import { Role, ServiceType, RequestType, RequestStatus } from "../types/index.js"

export const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres").max(100),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").max(100),
  phone: z.string().optional(),
  role: z.nativeEnum(Role).default(Role.CLIENT),
})

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "Nova senha deve ter no mínimo 6 caracteres").max(100),
})

export const vehicleSchema = z.object({
  brand: z.string().min(1, "Marca é obrigatória"),
  model: z.string().min(1, "Modelo é obrigatório"),
  year: z.number().int().min(1900).max(2099),
  plate: z.string().optional(),
  cleaningRequirements: z.string().optional(),
})

export const updateVehicleSchema = vehicleSchema.partial()

export const professionalProfileSchema = z.object({
  bio: z.string().max(500).optional(),
  maxRadiusKm: z.number().min(1).max(100).optional(),
  servicesAvailable: z.array(z.nativeEnum(ServiceType)).optional(),
})

export const workingHourSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:mm"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:mm"),
  isAvailable: z.boolean().default(true),
})

export const expressRequestSchema = z.object({
  vehicleId: z.string(),
  serviceType: z.nativeEnum(ServiceType),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().min(1, "Endereço é obrigatório"),
  notes: z.string().optional(),
  paymentMethod: z.string().optional(),
})

export const scheduledRequestSchema = z.object({
  vehicleId: z.string(),
  serviceType: z.nativeEnum(ServiceType),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário deve estar no formato HH:mm"),
  professionalId: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().min(1, "Endereço é obrigatório"),
  notes: z.string().optional(),
  paymentMethod: z.string().optional(),
})

export const statusUpdateSchema = z.object({
  status: z.nativeEnum(RequestStatus),
})

export const cancelRequestSchema = z.object({
  reason: z.string().optional(),
})

export const reviewSchema = z.object({
  serviceRequestId: z.string(),
  reviewedId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
})

export const nearbyQuerySchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(100).optional(),
  serviceType: z.nativeEnum(ServiceType).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
})

export const productSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  category: z.string().min(1, "Categoria é obrigatória"),
  price: z.number().positive("Preço deve ser positivo"),
  imageUrl: z.string().optional(),
  stock: z.number().int().min(0).default(0),
})

export const storeOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().positive(),
  })).min(1, "Carrinho vazio"),
  paymentMethod: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type VehicleInput = z.infer<typeof vehicleSchema>
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>
export type ProfessionalProfileInput = z.infer<typeof professionalProfileSchema>
export type WorkingHourInput = z.infer<typeof workingHourSchema>
export type ExpressRequestInput = z.infer<typeof expressRequestSchema>
export type ScheduledRequestInput = z.infer<typeof scheduledRequestSchema>
export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>
export type CancelRequestInput = z.infer<typeof cancelRequestSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
export type NearbyQueryInput = z.infer<typeof nearbyQuerySchema>
export type ProductInput = z.infer<typeof productSchema>
export type StoreOrderInput = z.infer<typeof storeOrderSchema>
