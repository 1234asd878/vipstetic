import type { Request, Response } from "express"
import * as userService from "./user.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function getProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const profile = await userService.getProfile(req.user.id)
  res.json(profile)
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const profile = await userService.updateProfile(req.user.id, req.body)
  res.json(profile)
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  await userService.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword)
  res.status(204).send()
}
