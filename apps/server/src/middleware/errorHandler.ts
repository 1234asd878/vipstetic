import { Prisma } from "@prisma/client"
import type { Request, Response, NextFunction } from "express"

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message)
    this.name = "AppError"
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.statusCode,
        message: err.message,
        details: err.details,
        timestamp: new Date().toISOString(),
      },
    })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({
        error: {
          code: 409,
          message: "Registro duplicado",
          details: err.meta,
          timestamp: new Date().toISOString(),
        },
      })
      return
    }
    if (err.code === "P2025") {
      res.status(404).json({
        error: {
          code: 404,
          message: "Registro não encontrado",
          timestamp: new Date().toISOString(),
        },
      })
      return
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      error: {
        code: 400,
        message: "Dados inválidos",
        timestamp: new Date().toISOString(),
      },
    })
    return
  }

  console.error("Unhandled error:", err)
  res.status(500).json({
    error: {
      code: 500,
      message: "Erro interno do servidor",
      timestamp: new Date().toISOString(),
    },
  })
}
