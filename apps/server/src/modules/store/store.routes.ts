import { Router } from "express"
import { productSchema, storeOrderSchema } from "@saas-estetica/shared"
import * as storeController from "./store.controller.js"
import { authenticate } from "../../middleware/auth.js"
import { validate } from "../../middleware/validate.js"

export const storeRouter = Router()

storeRouter.get("/products", storeController.listProducts)
storeRouter.get("/products/:id", storeController.getProduct)
storeRouter.post("/products", validate(productSchema), storeController.createProduct)
storeRouter.post("/orders", authenticate, validate(storeOrderSchema), storeController.createOrder)
storeRouter.get("/orders", authenticate, storeController.getUserOrders)
storeRouter.get("/orders/:id", authenticate, storeController.getOrder)
