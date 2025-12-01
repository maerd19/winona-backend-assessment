import request from "supertest";
import app from "../src/app";
import { pool } from "../src/db";
import * as authService from "../src/services/authService";

describe("Profile Endpoint", () => {
  const testEmail = `profile-test-${Date.now()}@example.com`;
  const testPassword = "TestPassword123!";
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create test user
    const user = await authService.registerUser(testEmail, testPassword);
    userId = user.id;
    authToken = authService.generateToken(userId);
  });

  afterAll(async () => {
    // Cleanup
    await pool.query("DELETE FROM users WHERE email = $1", [testEmail]);
    await pool.end();
  });

  describe("GET /profile", () => {
    it("should return user profile with valid token", async () => {
      const response = await request(app)
        .get("/profile")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("id", userId);
      expect(response.body).toHaveProperty("email", testEmail);
      expect(response.body).toHaveProperty("created_at");
      expect(response.body).not.toHaveProperty("password");
    });

    it("should return 401 without authorization header", async () => {
      const response = await request(app).get("/profile");

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "No token provided");
    });

    it("should return 401 with invalid token", async () => {
      const response = await request(app)
        .get("/profile")
        .set("Authorization", "Bearer invalid_token_here");

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "Invalid token");
    });

    it("should return 401 with malformed authorization header", async () => {
      const response = await request(app)
        .get("/profile")
        .set("Authorization", "InvalidFormat");

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error");
    });

    it("should accept token without Bearer prefix", async () => {
      const response = await request(app)
        .get("/profile")
        .set("Authorization", authToken);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("email", testEmail);
    });
  });
});
