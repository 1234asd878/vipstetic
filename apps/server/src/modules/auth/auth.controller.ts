import type { Request, Response } from "express"
import * as authService from "./auth.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function register(req: Request, res: Response): Promise<void> {
  const result = await authService.register(req.body)
  res.status(201).json(result)
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body)
  res.json(result)
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const user = await authService.me(req.user.id)
  res.json(user)
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body
  if (!refreshToken) throw new AppError(400, "Refresh token é obrigatório")
  const tokens = await authService.refreshAccessToken(refreshToken)
  res.json(tokens)
}

export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body
  if (refreshToken) {
    await authService.logout(refreshToken)
  }
  res.status(204).send()
}
