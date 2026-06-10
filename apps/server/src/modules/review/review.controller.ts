import type { Request, Response } from "express"
import * as reviewService from "./review.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function createReview(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const review = await reviewService.createReview(req.user.id, req.body)
  res.status(201).json(review)
}

export async function getUserReviews(req: Request, res: Response): Promise<void> {
  const userId = req.params.userId
  if (!userId) throw new AppError(400, "ID do usuário não fornecido")
  const reviews = await reviewService.getUserReviews(userId)
  res.json(reviews)
}
