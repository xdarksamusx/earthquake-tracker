import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "./app";
import { pool } from "./db";

afterAll(async () => {
  await pool.end();
});

describe("public routes", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /earthquakes only returns quakes at or above minMag", async () => {
    const res = await request(app).get("/earthquakes?minMag=6");
    expect(res.status).toBe(200);
    for (const quake of res.body) {
      expect(Number(quake.magnitude)).toBeGreaterThanOrEqual(6);
    }
  });

  it("GET /earthquakes respects the limit", async () => {
    const res = await request(app).get("/earthquakes?limit=3");
    expect(res.status).toBe(200);
    expect(res.body.length).toBeLessThanOrEqual(3);
  });
});

describe("auth", () => {
  it("rejects login for an unknown email", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "nobody@example.com", password: "whatever123" });
    expect(res.status).toBe(401);
  });

  it("rejects login with missing fields", async () => {
    const res = await request(app).post("/auth/login").send({});
    expect(res.status).toBe(400);
  });

  it("rejects registration with a short password", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "short@example.com", password: "abc" });
    expect(res.status).toBe(400);
  });
});

describe("watchlist protection", () => {
  it("rejects requests with no token", async () => {
    const res = await request(app).get("/watchlist");
    expect(res.status).toBe(401);
  });

  it("rejects requests with a fake token", async () => {
    const res = await request(app)
      .get("/watchlist")
      .set("Authorization", "Bearer not-a-real-token");
    expect(res.status).toBe(401);
  });
});