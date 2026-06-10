import type { Request, Response } from "express"
import * as professionalService from "./professional.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function updateProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  if (req.user.role !== "PROFESSIONAL") throw new AppError(403, "Apenas profissionais")
  const profile = await professionalService.updateProfile(req.user.id, req.body)
  res.json(profile)
}

export async function toggleStatus(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  if (req.user.role !== "PROFESSIONAL") throw new AppError(403, "Apenas profissionais")
  const profile = await professionalService.toggleStatus(req.user.id, req.body.isOnline)
  res.json(profile)
}

export async function updateLocation(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  if (req.user.role !== "PROFESSIONAL") throw new AppError(403, "Apenas profissionais")
  const profile = await professionalService.updateLocation(req.user.id, req.body.latitude, req.body.longitude)
  res.json(profile)
}

export async function getNearby(req: Request, res: Response): Promise<void> {
  const latitude = req.query.latitude
  if (!latitude) throw new AppError(400, "latitude é obrigatória")
  const longitude = req.query.longitude
  if (!longitude) throw new AppError(400, "longitude é obrigatória")
  const query = {
    latitude: Number(latitude),
    longitude: Number(longitude),
    radiusKm: req.query.radiusKm ? Number(req.query.radiusKm) : undefined,
    serviceType: req.query.serviceType as any,
  }
  const professionals = await professionalService.getNearby(query)
  res.json(professionals)
}

export async function getById(req: Request, res: Response): Promise<void> {
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const profile = await professionalService.getProfileById(id)
  res.json(profile)
}
