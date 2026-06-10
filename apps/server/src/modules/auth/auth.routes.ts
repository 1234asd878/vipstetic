import { Router } from "express"
import { registerSchema, loginSchema } from "@saas-estetica/shared"
import * as authController from "./auth.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const authRouter = Router()

authRouter.post("/register", validate(registerSchema), authController.register)
authRouter.post("/login", validate(loginSchema), authController.login)
authRouter.get("/me", authenticate, authController.me)
authRouter.post("/refresh", authController.refresh)
authRouter.post("/logout", authController.logout)
