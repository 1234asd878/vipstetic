import { Router } from "express"
import { professionalProfileSchema } from "@saas-estetica/shared"
import * as professionalController from "./professional.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const professionalRouter = Router()

professionalRouter.get("/nearby", professionalController.getNearby)
professionalRouter.get("/:id", professionalController.getById)
professionalRouter.put("/profile", authenticate, validate(professionalProfileSchema), professionalController.updateProfile)
professionalRouter.patch("/status", authenticate, professionalController.toggleStatus)
professionalRouter.patch("/location", authenticate, professionalController.updateLocation)
