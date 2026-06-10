import { Router } from "express"
import { reviewSchema } from "@saas-estetica/shared"
import * as reviewController from "./review.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const reviewRouter = Router()

reviewRouter.post("/", authenticate, validate(reviewSchema), reviewController.createReview)
reviewRouter.get("/user/:userId", reviewController.getUserReviews)
