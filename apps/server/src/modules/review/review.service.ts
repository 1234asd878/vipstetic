import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { ReviewInput } from "@saas-estetica/shared"

export async function createReview(reviewerId: string, input: ReviewInput) {
  const request = await prisma.serviceRequest.findUnique({
    where: { id: input.serviceRequestId },
  })
  if (!request) throw new AppError(404, "Pedido não encontrado")
  if (request.status !== "FINISHED") throw new AppError(400, "Só é possível avaliar pedidos finalizados")
  if (request.clientId !== reviewerId && request.professionalId !== reviewerId) {
    throw new AppError(403, "Você não participou deste pedido")
  }

  const existing = await prisma.review.findUnique({
    where: { serviceRequestId: input.serviceRequestId },
  })
  if (existing) throw new AppError(409, "Este pedido já foi avaliado")

  const review = await prisma.review.create({
    data: {
      serviceRequestId: input.serviceRequestId,
      reviewerId,
      reviewedId: input.reviewedId,
      rating: input.rating,
      comment: input.comment ?? null,
    },
  })

  await updateProfessionalScore(input.reviewedId)

  return review
}

export async function getUserReviews(userId: string) {
  return prisma.review.findMany({
    where: { reviewedId: userId },
    include: { reviewer: { select: { id: true, name: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
  })
}

async function updateProfessionalScore(professionalId: string) {
  const reviews = await prisma.review.findMany({
    where: { reviewedId: professionalId },
    select: { rating: true },
  })

  const total = reviews.reduce((sum, r) => sum + r.rating, 0)
  const avg = reviews.length > 0 ? total / reviews.length : 0

  await prisma.professionalProfile.updateMany({
    where: { userId: professionalId },
    data: { rating: Math.round(avg * 10) / 10, reviewsCount: reviews.length },
  })
}
