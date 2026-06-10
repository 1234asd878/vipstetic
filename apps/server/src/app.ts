import "express-async-errors"
import express from "express"
import cors from "cors"
import helmet from "helmet"
import rateLimit from "express-rate-limit"
import { env } from "./config/env.js"
import { errorHandler } from "./middleware/errorHandler.js"
import { authRouter } from "./modules/auth/auth.routes.js"
import { userRouter } from "./modules/user/user.routes.js"
import { vehicleRouter } from "./modules/vehicle/vehicle.routes.js"
import { professionalRouter } from "./modules/professional/professional.routes.js"
import { serviceRouter } from "./modules/service/service.routes.js"
import { storeRouter } from "./modules/store/store.routes.js"
import { reviewRouter } from "./modules/review/review.routes.js"

const app = express()

app.use(helmet())
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }))
app.use(express.json({ limit: "10mb" }))

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 429, message: "Muitas requisições. Tente novamente em 15 minutos." } },
  }),
)

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

app.use("/api/auth", authRouter)
app.use("/api/users", userRouter)
app.use("/api/vehicles", vehicleRouter)
app.use("/api/professionals", professionalRouter)
app.use("/api/services", serviceRouter)
app.use("/api/store", storeRouter)
app.use("/api/reviews", reviewRouter)

app.use(errorHandler)

export { app }
