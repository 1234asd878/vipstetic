import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { ProfessionalProfileInput, NearbyQueryInput } from "@saas-estetica/shared"

function unpackServices(val: unknown): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  if (typeof val === "string" && val) return val.split(",").filter(Boolean)
  return []
}

function packServices(val: string[] | undefined): string | undefined {
  if (!val) return undefined
  return val.join(",")
}

export async function updateProfile(userId: string, input: ProfessionalProfileInput) {
  const profile = await prisma.professionalProfile.findUnique({ where: { userId } })
  if (!profile) throw new AppError(404, "Perfil profissional não encontrado")

  const data: Record<string, unknown> = {}
  if (input.bio !== undefined) data.bio = input.bio
  if (input.maxRadiusKm !== undefined) data.maxRadiusKm = input.maxRadiusKm
  if (input.servicesAvailable !== undefined) {
    data.servicesAvailable = packServices(input.servicesAvailable)
  }

  return prisma.professionalProfile.update({
    where: { userId },
    data,
  })
}

export async function toggleStatus(userId: string, isOnline: boolean) {
  const profile = await prisma.professionalProfile.findUnique({ where: { userId } })
  if (!profile) throw new AppError(404, "Perfil profissional não encontrado")

  return prisma.professionalProfile.update({
    where: { userId },
    data: { isOnline },
  })
}

export async function updateLocation(userId: string, latitude: number, longitude: number) {
  const profile = await prisma.professionalProfile.findUnique({ where: { userId } })
  if (!profile) throw new AppError(404, "Perfil profissional não encontrado")

  return prisma.professionalProfile.update({
    where: { userId },
    data: { latitude, longitude },
  })
}

export async function getNearby(query: NearbyQueryInput) {
  const radius = query.radiusKm ?? 10
  const all = await prisma.professionalProfile.findMany({
    where: {
      isOnline: true,
      latitude: { not: null },
      longitude: { not: null },
    },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  })

  return all
    .filter((p) => {
      if (p.latitude === null || p.longitude === null) return false
      const services = unpackServices(p.servicesAvailable)
      if (query.serviceType && !services.includes(query.serviceType)) return false
      const distance = haversineDistance(query.latitude, query.longitude, p.latitude, p.longitude)
      return distance <= radius
    })
    .map((p) => ({
      id: p.id,
      userId: p.userId,
      name: p.user.name,
      avatar: p.user.avatar,
      latitude: p.latitude,
      longitude: p.longitude,
      rating: p.rating,
      reviewsCount: p.reviewsCount,
      servicesAvailable: unpackServices(p.servicesAvailable),
      maxRadiusKm: p.maxRadiusKm,
    }))
}

export async function getProfileById(profileId: string) {
  const profile = await prisma.professionalProfile.findUnique({
    where: { id: profileId },
    include: { user: { select: { id: true, name: true, avatar: true, email: true } }, workingHours: true },
  })
  if (!profile) throw new AppError(404, "Profissional não encontrado")
  return profile
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}
