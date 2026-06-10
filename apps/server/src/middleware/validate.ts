import type { Request, Response, NextFunction } from "express"
import type { ZodSchema } from "zod"
import { AppError } from "./errorHandler.js"

export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      throw new AppError(422, "Dados inválidos", result.error.flatten().fieldErrors)
    }
    req[source] = result.data
    next()
  }
}
