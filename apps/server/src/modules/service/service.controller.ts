import type { Request, Response } from "express"
import * as serviceService from "./service.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function createExpress(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const request = await serviceService.createExpress(req.user.id, req.body)
  res.status(201).json(request)
}

export async function createScheduled(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const request = await serviceService.createScheduled(req.user.id, req.body)
  res.status(201).json(request)
}

export async function acceptRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  if (req.user.role !== "PROFESSIONAL") throw new AppError(403, "Apenas profissionais")
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const request = await serviceService.acceptRequest(id, req.user.id)
  res.json(request)
}

export async function updateStatus(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  if (req.user.role !== "PROFESSIONAL") throw new AppError(403, "Apenas profissionais")
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const request = await serviceService.updateStatus(id, req.user.id, req.body.status)
  res.json(request)
}

export async function cancelRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const request = await serviceService.cancelRequest(id, req.user.id, req.body?.reason)
  res.json(request)
}

export async function getClientRequests(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const requests = await serviceService.getClientRequests(req.user.id)
  res.json(requests)
}

export async function getProfessionalRequests(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const requests = await serviceService.getProfessionalRequests(req.user.id)
  res.json(requests)
}

export async function getActiveRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const requests = await serviceService.getActiveRequest(req.user.id)
  res.json(requests)
}
