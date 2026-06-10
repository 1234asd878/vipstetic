import { PrismaClient } from "@prisma/client"

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  // Connection timeout to avoid hanging when DB is unavailable
  datasourceUrl: process.env.DATABASE_URL,
})
