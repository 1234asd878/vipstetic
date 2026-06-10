import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: "CLIENT" | "PROFESSIONAL"
  avatar?: string
}

export interface Vehicle {
  id: string
  userId: string
  brand: string
  model: string
  year: number
  plate: string
  cleaningRequirements: string
}

export interface ProfessionalProfile {
  userId: string
  bio: string
  latitude: number
  longitude: number
  isOnline: boolean
  maxRadiusKm: number
  rating: number
  reviewsCount: number
  servicesAvailable: string[]
}

export interface ServiceRequest {
  id: string
  clientId: string
  professionalId?: string
  vehicleId: string
  serviceType: string
  requestType: "EXPRESS" | "SCHEDULED"
  status: "RESERVED" | "LOCATED" | "STARTED" | "FINISHED" | "CANCELLED"
  date?: string
  time?: string
  latitude: number
  longitude: number
  address: string
  notes?: string
  estimatedPrice: number
  finalPrice?: number
  paymentMethod?: string
  createdAt: string
}

export interface Product {
  id: string
  name: string
  description: string
  category: string
  price: number
  imageUrl?: string
  stock: number
}

export interface StoreOrder {
  id: string
  userId: string
  items: { productId: string; quantity: number; unitPrice: number }[]
  total: number
  status: string
  paymentMethod?: string
  createdAt: string
}

export interface Review {
  id: string
  serviceRequestId: string
  reviewerId: string
  reviewedId: string
  rating: number
  comment?: string
  createdAt: string
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const MOCK_CLIENT: User = {
  id: "client-1",
  name: "João Cliente",
  email: "joao@email.com",
  phone: "(11) 99999-0001",
  role: "CLIENT",
}

const MOCK_PROFESSIONAL: User = {
  id: "pro-1",
  name: "Carlos Profissional",
  email: "carlos@email.com",
  phone: "(11) 99999-0002",
  role: "PROFESSIONAL",
}

const MOCK_VEHICLES: Vehicle[] = [
  { id: "v1", userId: "client-1", brand: "Fiat", model: "Uno", year: 2020, plate: "ABC-1234", cleaningRequirements: "Pintura sensível" },
  { id: "v2", userId: "client-1", brand: "Honda", model: "Civic", year: 2022, plate: "XYZ-5678", cleaningRequirements: "" },
]

const MOCK_PROFILES: ProfessionalProfile[] = [
  { userId: "pro-1", bio: "Especialista em estética automotiva há 5 anos", latitude: -23.5505, longitude: -46.6333, isOnline: true, maxRadiusKm: 15, rating: 4.8, reviewsCount: 23, servicesAvailable: ["QUICK_WASH", "COMPLETE_WASH", "FULL_DETAILING"] },
  { userId: "pro-2", bio: "Detalhamento premium", latitude: -23.561, longitude: -46.656, isOnline: true, maxRadiusKm: 10, rating: 4.5, reviewsCount: 15, servicesAvailable: ["QUICK_WASH", "COMPLETE_WASH"] },
  { userId: "pro-3", bio: "Rápido e eficiente", latitude: -23.547, longitude: -46.62, isOnline: false, maxRadiusKm: 8, rating: 4.2, reviewsCount: 8, servicesAvailable: ["QUICK_WASH"] },
]

const MOCK_PRODUCTS: Product[] = [
  { id: "p1", name: "Shampoo Automotivo", description: "Shampoo neutro para lavagem", category: "Limpeza", price: 29.90, stock: 50 },
  { id: "p2", name: "Cera Automotiva", description: "Cera de carnaúba premium", category: "Acabamento", price: 49.90, stock: 30 },
  { id: "p3", name: "Pretinho para Pneus", description: "Revitalizador de pneus", category: "Acabamento", price: 19.90, stock: 100 },
  { id: "p4", name: "Kit Microfibra", description: "5 panos de microfibra", category: "Ferramentas", price: 39.90, stock: 25 },
  { id: "p5", name: "Limpador de Painel", description: "Limpa painéis internos", category: "Limpeza", price: 24.90, stock: 40 },
  { id: "p6", name: "Aromatizante", description: "Fragrância automotiva", category: "Acessórios", price: 14.90, stock: 60 },
]

function getPrice(serviceType: string): number {
  const prices: Record<string, number> = { QUICK_WASH: 49.90, COMPLETE_WASH: 89.90, FULL_DETAILING: 199.90 }
  return prices[serviceType] ?? 0
}

interface AppState {
  currentUserId: string | null
  users: User[]
  vehicles: Vehicle[]
  professionalProfiles: ProfessionalProfile[]
  serviceRequests: ServiceRequest[]
  products: Product[]
  storeOrders: StoreOrder[]
  reviews: Review[]

  setCurrentUser: (id: string | null) => void
  addUser: (u: User) => void
  addVehicle: (v: Vehicle) => void
  removeVehicle: (id: string) => void
  toggleProfessionalOnline: (userId: string) => void
  updateProfessionalLocation: (userId: string, lat: number, lng: number) => void
  addServiceRequest: (sr: ServiceRequest) => void
  acceptRequest: (requestId: string, professionalId: string) => void
  updateRequestStatus: (requestId: string, status: ServiceRequest["status"]) => void
  cancelRequest: (requestId: string) => void
  addStoreOrder: (order: StoreOrder) => void
  addReview: (r: Review) => void
  getCurrentUser: () => User | null
  getUserVehicles: (userId: string) => Vehicle[]
  getActiveRequests: (userId: string) => ServiceRequest[]
  getClientRequests: (userId: string) => ServiceRequest[]
  getProfessionalRequests: (proId: string) => ServiceRequest[]
  getUserReviews: (userId: string) => Review[]
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUserId: "client-1",
      users: [MOCK_CLIENT, MOCK_PROFESSIONAL, { id: "pro-2", name: "Ana Detailing", email: "ana@email.com", phone: "(11) 99999-0003", role: "PROFESSIONAL" }, { id: "pro-3", name: "Marcos Rápido", email: "marcos@email.com", phone: "(11) 99999-0004", role: "PROFESSIONAL" }],
      vehicles: MOCK_VEHICLES,
      professionalProfiles: MOCK_PROFILES,
      serviceRequests: [],
      products: MOCK_PRODUCTS,
      storeOrders: [],
      reviews: [],

      setCurrentUser: (id) => set({ currentUserId: id }),

      addUser: (u) => set((s) => ({ users: [...s.users, u] })),

      addVehicle: (v) => set((s) => ({ vehicles: [...s.vehicles, v] })),

      removeVehicle: (id) => set((s) => ({ vehicles: s.vehicles.filter((v) => v.id !== id) })),

      toggleProfessionalOnline: (userId) =>
        set((s) => ({
          professionalProfiles: s.professionalProfiles.map((p) =>
            p.userId === userId ? { ...p, isOnline: !p.isOnline } : p,
          ),
        })),

      updateProfessionalLocation: (userId, lat, lng) =>
        set((s) => ({
          professionalProfiles: s.professionalProfiles.map((p) =>
            p.userId === userId ? { ...p, latitude: lat, longitude: lng } : p,
          ),
        })),

      addServiceRequest: (sr) =>
        set((s) => ({ serviceRequests: [sr, ...s.serviceRequests] })),

      acceptRequest: (requestId, professionalId) => {
        const profile = get().professionalProfiles.find((p) => p.userId === professionalId)
        set((s) => ({
          serviceRequests: s.serviceRequests.map((r) =>
            r.id === requestId ? { ...r, professionalId, status: "RESERVED" as const } : r,
          ),
        }))
      },

      updateRequestStatus: (requestId, status) =>
        set((s) => ({
          serviceRequests: s.serviceRequests.map((r) =>
            r.id === requestId ? { ...r, status } : r,
          ),
        })),

      cancelRequest: (requestId) =>
        set((s) => ({
          serviceRequests: s.serviceRequests.map((r) =>
            r.id === requestId ? { ...r, status: "CANCELLED" as const } : r,
          ),
        })),

      addStoreOrder: (order) =>
        set((s) => ({ storeOrders: [order, ...s.storeOrders] })),

      addReview: (r) =>
        set((s) => {
          const updated = [r, ...s.reviews]
          const reviewedUser = get().users.find((u) => u.id === r.reviewedId)
          if (reviewedUser?.role === "PROFESSIONAL") {
            const userReviews = updated.filter((rev) => rev.reviewedId === r.reviewedId)
            const avg = userReviews.reduce((a, b) => a + b.rating, 0) / userReviews.length
            return {
              reviews: updated,
              professionalProfiles: s.professionalProfiles.map((p) =>
                p.userId === r.reviewedId
                  ? { ...p, rating: Math.round(avg * 10) / 10, reviewsCount: userReviews.length }
                  : p,
              ),
            }
          }
          return { reviews: updated }
        }),

      getCurrentUser: () => {
        const state = get()
        return state.users.find((u) => u.id === state.currentUserId) ?? null
      },

      getUserVehicles: (userId) => get().vehicles.filter((v) => v.userId === userId),

      getActiveRequests: (userId) =>
        get().serviceRequests.filter(
          (r) =>
            (r.clientId === userId || r.professionalId === userId) &&
            ["RESERVED", "LOCATED", "STARTED"].includes(r.status),
        ),

      getClientRequests: (userId) =>
        get().serviceRequests.filter((r) => r.clientId === userId),

      getProfessionalRequests: (proId) =>
        get().serviceRequests.filter((r) => r.professionalId === proId),

      getUserReviews: (userId) =>
        get().reviews.filter((r) => r.reviewedId === userId),
    }),
    { name: "estetica-express-app" },
  ),
)
