import type { Request, Response } from "express"
import * as vehicleService from "./vehicle.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function createVehicle(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const vehicle = await vehicleService.createVehicle(req.user.id, req.body)
  res.status(201).json(vehicle)
}

export async function getUserVehicles(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const vehicles = await vehicleService.getUserVehicles(req.user.id)
  res.json(vehicles)
}

export async function updateVehicle(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const vehicle = await vehicleService.updateVehicle(id, req.user.id, req.body)
  res.json(vehicle)
}

export async function deleteVehicle(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  await vehicleService.deleteVehicle(id, req.user.id)
  res.status(204).send()
}
