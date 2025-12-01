import request from "supertest";
import app from "../src/app";
import { pool } from "../src/db";

describe("Auth Endpoints", () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "TestPassword123!";

  afterAll(async () => {
    // Cleanup test user
    await pool.query("DELETE FROM users WHERE email = $1", [testEmail]);
    await pool.end();
  });

  describe("POST /auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/auth/register")
        .send({
          email: testEmail,
          password: testPassword,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty("message", "User registered");
      expect(response.body.user).toHaveProperty("id");
      expect(response.body.user).toHaveProperty("email", testEmail);
      expect(response.body.user).not.toHaveProperty("password");
    });

    it("should return 400 if user already exists", async () => {
      const response = await request(app)
        .post("/auth/register")
        .send({
          email: testEmail,
          password: testPassword,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error", "User already exists");
    });

    it("should return 400 if email is missing", async () => {
      const response = await request(app)
        .post("/auth/register")
        .send({
          password: testPassword,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("should return 400 if password is missing", async () => {
      const response = await request(app)
        .post("/auth/register")
        .send({
          email: testEmail,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });
  });

  describe("POST /auth/login", () => {
    it("should login successfully with valid credentials", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({
          email: testEmail,
          password: testPassword,
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("token");
      expect(typeof response.body.token).toBe("string");
      expect(response.body.token.length).toBeGreaterThan(0);
    });

    it("should return 401 with invalid email", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({
          email: "nonexistent@example.com",
          password: testPassword,
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "Invalid credentials");
    });

    it("should return 401 with invalid password", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({
          email: testEmail,
          password: "WrongPassword123!",
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "Invalid credentials");
    });

    it("should return 400 if email is missing", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({
          password: testPassword,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("should return 400 if password is missing", async () => {
      const response = await request(app)
        .post("/auth/login")
        .send({
          email: testEmail,
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });
  });
});
