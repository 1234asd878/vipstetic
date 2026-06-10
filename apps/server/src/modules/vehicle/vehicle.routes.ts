import { Router } from "express"
import { vehicleSchema } from "@saas-estetica/shared"
import * as vehicleController from "./vehicle.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const vehicleRouter = Router()

vehicleRouter.post("/", authenticate, validate(vehicleSchema), vehicleController.createVehicle)
vehicleRouter.get("/", authenticate, vehicleController.getUserVehicles)
vehicleRouter.put("/:id", authenticate, vehicleController.updateVehicle)
vehicleRouter.delete("/:id", authenticate, vehicleController.deleteVehicle)
