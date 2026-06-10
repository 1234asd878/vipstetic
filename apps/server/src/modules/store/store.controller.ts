import type { Request, Response } from "express"
import * as storeService from "./store.service.js"
import { AppError } from "../../middleware/errorHandler.js"

export async function listProducts(req: Request, res: Response): Promise<void> {
  const products = await storeService.listProducts(req.query.category as string | undefined)
  res.json(products)
}

export async function getProduct(req: Request, res: Response): Promise<void> {
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const product = await storeService.getProduct(id)
  res.json(product)
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  const product = await storeService.createProduct(req.body)
  res.status(201).json(product)
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const order = await storeService.createOrder(req.user.id, req.body)
  res.status(201).json(order)
}

export async function getUserOrders(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError(401, "Não autenticado")
  const orders = await storeService.getUserOrders(req.user.id)
  res.json(orders)
}

export async function getOrder(req: Request, res: Response): Promise<void> {
  const id = req.params.id
  if (!id) throw new AppError(400, "ID não fornecido")
  const order = await storeService.getOrder(id)
  res.json(order)
}
