import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { VehicleInput } from "@saas-estetica/shared"

export async function createVehicle(userId: string, input: VehicleInput) {
  return prisma.vehicle.create({
    data: { ...input, userId },
  })
}

export async function getUserVehicles(userId: string) {
  return prisma.vehicle.findMany({ where: { userId } })
}

export async function updateVehicle(vehicleId: string, userId: string, input: Partial<VehicleInput>) {
  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, userId } })
  if (!vehicle) throw new AppError(404, "Veículo não encontrado")
  return prisma.vehicle.update({ where: { id: vehicleId }, data: input })
}

export async function deleteVehicle(vehicleId: string, userId: string) {
  const vehicle = await prisma.vehicle.findFirst({ where: { id: vehicleId, userId } })
  if (!vehicle) throw new AppError(404, "Veículo não encontrado")
  await prisma.vehicle.delete({ where: { id: vehicleId } })
}
