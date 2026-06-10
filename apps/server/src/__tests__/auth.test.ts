import { describe, it, expect, beforeAll } from "vitest"
import request from "supertest"
import { app } from "../app.js"

describe("Auth", () => {
  const testUser = {
    name: "Test User",
    email: `test_${Date.now()}@example.com`,
    password: "123456",
    role: "CLIENT" as const,
  }

  let accessToken: string
  let refreshToken: string

  it("POST /api/auth/register - should create user", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty("tokens")
    expect(res.body).toHaveProperty("user")
    expect(res.body.user.email).toBe(testUser.email)
    accessToken = res.body.tokens.accessToken
    refreshToken = res.body.tokens.refreshToken
  })

  it("POST /api/auth/register - should reject duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser)
    expect(res.status).toBe(409)
  })

  it("POST /api/auth/login - should authenticate", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty("tokens")
    accessToken = res.body.tokens.accessToken
    refreshToken = res.body.tokens.refreshToken
  })

  it("POST /api/auth/login - should reject wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: "wrong",
    })
    expect(res.status).toBe(401)
  })

  it("GET /api/auth/me - should return profile", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.email).toBe(testUser.email)
  })

  it("GET /api/auth/me - should reject without token", async () => {
    const res = await request(app).get("/api/auth/me")
    expect(res.status).toBe(401)
  })

  it("POST /api/auth/refresh - should return new tokens", async () => {
    const res = await request(app).post("/api/auth/refresh").send({ refreshToken })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty("accessToken")
  })

  it("POST /api/auth/logout - should invalidate refresh token", async () => {
    const res = await request(app).post("/api/auth/logout").send({ refreshToken })
    expect(res.status).toBe(204)
  })

  it("POST /api/auth/register - should reject invalid data", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "A" })
    expect(res.status).toBe(422)
  })
})
