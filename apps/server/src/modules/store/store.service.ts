import { prisma } from "../../lib/prisma.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { ProductInput, StoreOrderInput } from "@saas-estetica/shared"

export async function listProducts(category?: string) {
  const where = { isActive: true, ...(category ? { category } : {}) }
  return prisma.product.findMany({ where, orderBy: { name: "asc" } })
}

export async function getProduct(productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product) throw new AppError(404, "Produto não encontrado")
  return product
}

export async function createProduct(input: ProductInput) {
  return prisma.product.create({ data: input })
}

export async function createOrder(userId: string, input: StoreOrderInput) {
  const items = await Promise.all(
    input.items.map(async (item) => {
      const product = await prisma.product.findUnique({ where: { id: item.productId } })
      if (!product) throw new AppError(404, `Produto ${item.productId} não encontrado`)
      if (product.stock < item.quantity) throw new AppError(400, `Estoque insuficiente para ${product.name}`)
      return { productId: item.productId, quantity: item.quantity, unitPrice: product.price }
    }),
  )

  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  const order = await prisma.storeOrder.create({
    data: {
      userId,
      total,
      paymentMethod: input.paymentMethod ?? null,
      items: { create: items },
    },
    include: { items: { include: { product: true } } },
  })

  for (const item of input.items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    })
  }

  return order
}

export async function getUserOrders(userId: string) {
  return prisma.storeOrder.findMany({
    where: { userId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  })
}

export async function getOrder(orderId: string) {
  const order = await prisma.storeOrder.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } },
  })
  if (!order) throw new AppError(404, "Pedido não encontrado")
  return order
}
