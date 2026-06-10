import { Router } from "express"
import { updateProfileSchema, changePasswordSchema } from "@saas-estetica/shared"
import * as userController from "./user.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const userRouter = Router()

userRouter.get("/me", authenticate, userController.getProfile)
userRouter.put("/profile", authenticate, validate(updateProfileSchema), userController.updateProfile)
userRouter.put("/password", authenticate, validate(changePasswordSchema), userController.changePassword)
