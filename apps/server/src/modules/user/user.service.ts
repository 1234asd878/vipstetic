import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { UpdateProfileInput } from "@saas-estetica/shared"

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      vehicles: true,
      professionalProfile: { include: { workingHours: true } },
    },
  })
  if (!user) throw new AppError(404, "Usuário não encontrado")
  const { passwordHash, ...safe } = user
  return safe
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.phone !== undefined && { phone: input.phone }),
      ...(input.avatar !== undefined && { avatar: input.avatar }),
    },
  })
  const { passwordHash, ...safe } = user
  return safe
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const bcrypt = await import("bcryptjs")
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new AppError(404, "Usuário não encontrado")

  const valid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!valid) throw new AppError(400, "Senha atual incorreta")

  const passwordHash = await bcrypt.hash(newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } })
}
