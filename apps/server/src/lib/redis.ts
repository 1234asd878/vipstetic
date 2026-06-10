import { createClient } from "redis"

let redisClient: ReturnType<typeof createClient> | null = null

export function getRedis(): ReturnType<typeof createClient> | null {
  return redisClient
}

export async function connectRedis(): Promise<void> {
  try {
    const client = createClient({
      url: process.env.REDIS_URL ?? "redis://localhost:6379",
      socket: { connectTimeout: 3000, reconnectStrategy: false },
    })
    client.on("error", () => {})
    redisClient = client
    await client.connect()
    console.log("Redis connected")
  } catch {
    console.log("Redis unavailable - running without cache")
    redisClient = null
  }
}
