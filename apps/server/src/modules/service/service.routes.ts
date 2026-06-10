import { Router } from "express"
import { expressRequestSchema, scheduledRequestSchema, statusUpdateSchema, cancelRequestSchema } from "@saas-estetica/shared"
import * as serviceController from "./service.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const serviceRouter = Router()

serviceRouter.post("/express", authenticate, validate(expressRequestSchema), serviceController.createExpress)
serviceRouter.post("/scheduled", authenticate, validate(scheduledRequestSchema), serviceController.createScheduled)
serviceRouter.get("/client", authenticate, serviceController.getClientRequests)
serviceRouter.get("/professional", authenticate, serviceController.getProfessionalRequests)
serviceRouter.get("/active", authenticate, serviceController.getActiveRequest)
serviceRouter.patch("/:id/accept", authenticate, serviceController.acceptRequest)
serviceRouter.patch("/:id/status", authenticate, validate(statusUpdateSchema), serviceController.updateStatus)
serviceRouter.patch("/:id/cancel", authenticate, validate(cancelRequestSchema), serviceController.cancelRequest)
