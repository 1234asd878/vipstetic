import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { prisma } from "../../lib/prisma.js"
import { env } from "../../config/env.js"
import { AppError } from "../../middleware/errorHandler.js"
import type { RegisterInput, LoginInput, UserPayload, TokenPair } from "@saas-estetica/shared"

function generateTokenPair(payload: UserPayload): TokenPair {
  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as string | number,
  } as jwt.SignOptions)
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as string | number,
  } as jwt.SignOptions)
  return { accessToken, refreshToken }
}

interface AuthResult {
  user: {
    id: string
    name: string
    email: string
    phone: string | null
    role: string
  }
  tokens: TokenPair
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw new AppError(409, "E-mail já cadastrado")
  }

  const passwordHash = await bcrypt.hash(input.password, 12)
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      phone: input.phone ?? null,
      role: input.role as any,
    },
  })

  if (input.role === "PROFESSIONAL") {
    await prisma.professionalProfile.create({
      data: { userId: user.id },
    })
  }

  const payload: UserPayload = { id: user.id, email: user.email, role: user.role as UserPayload["role"] }
  const tokens = generateTokenPair(payload)

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: tokens.refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })

  return {
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    tokens,
  }
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user) {
    throw new AppError(401, "E-mail ou senha inválidos")
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash)
  if (!valid) {
    throw new AppError(401, "E-mail ou senha inválidos")
  }

  const payload: UserPayload = { id: user.id, email: user.email, role: user.role as UserPayload["role"] }
  const tokens = generateTokenPair(payload)

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: tokens.refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })

  return {
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    tokens,
  }
}

export async function me(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      vehicles: true,
      professionalProfile: true,
    },
  })
  if (!user) {
    throw new AppError(404, "Usuário não encontrado")
  }
  const { passwordHash, ...safeUser } = user
  return safeUser
}

export async function refreshAccessToken(refreshTokenStr: string): Promise<TokenPair> {
  const stored = await prisma.refreshToken.findUnique({
    where: { token: refreshTokenStr },
  })
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError(401, "Refresh token inválido ou expirado")
  }

  const payload = jwt.verify(refreshTokenStr, env.JWT_REFRESH_SECRET) as UserPayload
  const newTokens = generateTokenPair(payload)

  await prisma.refreshToken.delete({ where: { id: stored.id } })
  await prisma.refreshToken.create({
    data: {
      userId: payload.id,
      token: newTokens.refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })

  return newTokens
}

export async function logout(refreshTokenStr: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token: refreshTokenStr } })
}
