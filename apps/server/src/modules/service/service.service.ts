import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { ExpressRequestInput, ScheduledRequestInput } from "@saas-estetica/shared"

const SERVICE_PRICES: Record<string, number> = {
  QUICK_WASH: 49.90,
  COMPLETE_WASH: 89.90,
  FULL_DETAILING: 199.90,
}

export async function createExpress(userId: string, input: ExpressRequestInput) {
  const activeOrder = await prisma.serviceRequest.findFirst({
    where: { clientId: userId, status: { in: ["RESERVED", "LOCATED", "STARTED"] } },
  })
  if (activeOrder) throw new AppError(400, "Você já possui um pedido ativo")

  const vehicle = await prisma.vehicle.findFirst({ where: { id: input.vehicleId, userId } })
  if (!vehicle) throw new AppError(400, "Veículo não encontrado")

  const request = await prisma.serviceRequest.create({
    data: {
      clientId: userId,
      vehicleId: input.vehicleId,
      serviceType: input.serviceType,
      requestType: "EXPRESS",
      status: "RESERVED",
      latitude: input.latitude,
      longitude: input.longitude,
      address: input.address,
      notes: input.notes ?? null,
      estimatedPrice: SERVICE_PRICES[input.serviceType] ?? 0,
      paymentMethod: input.paymentMethod ?? null,
    },
  })

  return request
}

export async function createScheduled(userId: string, input: ScheduledRequestInput) {
  const activeOrder = await prisma.serviceRequest.findFirst({
    where: { clientId: userId, status: { in: ["RESERVED", "LOCATED", "STARTED"] } },
  })
  if (activeOrder) throw new AppError(400, "Você já possui um pedido ativo")

  const vehicle = await prisma.vehicle.findFirst({ where: { id: input.vehicleId, userId } })
  if (!vehicle) throw new AppError(400, "Veículo não encontrado")

  const professional = await prisma.professionalProfile.findUnique({ where: { userId: input.professionalId } })
  if (!professional) throw new AppError(400, "Profissional não encontrado")

  const conflict = await prisma.serviceRequest.findFirst({
    where: {
      professionalId: input.professionalId,
      date: new Date(input.date),
      time: input.time,
      status: { not: "CANCELLED" },
    },
  })
  if (conflict) throw new AppError(409, "Horário já agendado com este profissional")

  const request = await prisma.serviceRequest.create({
    data: {
      clientId: userId,
      professionalId: input.professionalId,
      vehicleId: input.vehicleId,
      serviceType: input.serviceType,
      requestType: "SCHEDULED",
      status: "RESERVED",
      date: new Date(input.date),
      time: input.time,
      latitude: input.latitude,
      longitude: input.longitude,
      address: input.address,
      notes: input.notes ?? null,
      estimatedPrice: SERVICE_PRICES[input.serviceType] ?? 0,
      paymentMethod: input.paymentMethod ?? null,
    },
  })

  return request
}

export async function acceptRequest(requestId: string, professionalId: string) {
  const request = await prisma.serviceRequest.findUnique({ where: { id: requestId } })
  if (!request) throw new AppError(404, "Pedido não encontrado")
  if (request.professionalId) throw new AppError(400, "Pedido já aceito por outro profissional")

  const active = await prisma.serviceRequest.findFirst({
    where: { professionalId, status: { in: ["RESERVED", "LOCATED", "STARTED"] } },
  })
  if (active) throw new AppError(400, "Você já possui um atendimento ativo")

  return prisma.serviceRequest.update({
    where: { id: requestId },
    data: { professionalId, status: "RESERVED" },
  })
}

export async function updateStatus(requestId: string, professionalId: string, status: string) {
  const request = await prisma.serviceRequest.findFirst({
    where: { id: requestId, professionalId },
  })
  if (!request) throw new AppError(404, "Pedido não encontrado")

  return prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status: status as any },
  })
}

export async function cancelRequest(requestId: string, userId: string, reason?: string) {
  const request = await prisma.serviceRequest.findFirst({
    where: { id: requestId, OR: [{ clientId: userId }, { professionalId: userId }] },
  })
  if (!request) throw new AppError(404, "Pedido não encontrado")
  if (request.status === "STARTED" || request.status === "FINISHED") {
    throw new AppError(400, "Não é possível cancelar um pedido em andamento ou finalizado")
  }

  return prisma.serviceRequest.update({
    where: { id: requestId },
    data: { status: "CANCELLED" },
  })
}

export async function getClientRequests(clientId: string) {
  return prisma.serviceRequest.findMany({
    where: { clientId },
    include: { vehicle: true, professional: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
  })
}

export async function getProfessionalRequests(professionalId: string) {
  return prisma.serviceRequest.findMany({
    where: { professionalId },
    include: { vehicle: true, client: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
  })
}

export async function getActiveRequest(userId: string) {
  return prisma.serviceRequest.findMany({
    where: {
      OR: [{ clientId: userId }, { professionalId: userId }],
      status: { in: ["RESERVED", "LOCATED", "STARTED"] },
    },
    include: {
      vehicle: true,
      client: { select: { id: true, name: true, avatar: true } },
      professional: { select: { id: true, name: true, avatar: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}
