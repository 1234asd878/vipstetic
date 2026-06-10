import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { AppError } from "./errorHandler.js"
import type { UserPayload } from "@saas-estetica/shared"

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Token não fornecido")
  }

  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as UserPayload
    req.user = payload
    next()
  } catch {
    throw new AppError(401, "Token inválido ou expirado")
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Acesso não autorizado")
    }
    next()
  }
}
