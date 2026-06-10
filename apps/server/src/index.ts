import { createServer } from "http"
import { Server } from "socket.io"
import { app } from "./app.js"
import { env } from "./config/env.js"
import { connectRedis } from "./lib/redis.js"

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: { origin: env.FRONTEND_URL, credentials: true },
})

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`)
  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`)
  })
})

async function bootstrap(): Promise<void> {
  console.log(`\n🚀  Starting server...`)
  await connectRedis()

  httpServer.listen(env.PORT, () => {
    console.log(`    Listening on http://localhost:${env.PORT}`)
    console.log(`    Frontend: ${env.FRONTEND_URL}\n`)
  })
}

bootstrap().catch((err) => {
  console.error("Fatal startup error:", err)
  process.exit(1)
})

export { io }
