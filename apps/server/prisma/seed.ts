import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash("123456", 12)

  const client = await prisma.user.upsert({
    where: { email: "cliente@teste.com" },
    update: {},
    create: {
      name: "Cliente Teste",
      email: "cliente@teste.com",
      passwordHash,
      phone: "(11) 99999-0001",
      role: "CLIENT",
      vehicles: {
        create: {
          brand: "Fiat",
          model: "Uno",
          year: 2020,
          plate: "ABC-1234",
          cleaningRequirements: "Cuidado com a pintura fosca",
        },
      },
    },
  })

  const professional = await prisma.user.upsert({
    where: { email: "profissional@teste.com" },
    update: {},
    create: {
      name: "Profissional Teste",
      email: "profissional@teste.com",
      passwordHash,
      phone: "(11) 99999-0002",
      role: "PROFESSIONAL",
      professionalProfile: {
        create: {
          bio: "Especialista em estética automotiva há 5 anos",
          latitude: -23.5505,
          longitude: -46.6333,
          isOnline: true,
          maxRadiusKm: 15,
          servicesAvailable: "QUICK_WASH,COMPLETE_WASH,FULL_DETAILING",
        },
      },
    },
  })

  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: "seed-prod-1" },
      update: {},
      create: { id: "seed-prod-1", name: "Shampoo Automotivo", description: "Shampoo neutro para lavagem", category: "Limpeza", price: 29.90, stock: 50 },
    }),
    prisma.product.upsert({
      where: { id: "seed-prod-2" },
      update: {},
      create: { id: "seed-prod-2", name: "Cera Automotiva", description: "Cera de carnaúba premium", category: "Acabamento", price: 49.90, stock: 30 },
    }),
    prisma.product.upsert({
      where: { id: "seed-prod-3" },
      update: {},
      create: { id: "seed-prod-3", name: "Pretinho para Pneus", description: "Revitalizador de pneus", category: "Acabamento", price: 19.90, stock: 100 },
    }),
  ])

  console.log(`Seed concluído: ${client.name}, ${professional.name}, ${products.length} produtos`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
