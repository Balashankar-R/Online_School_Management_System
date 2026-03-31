const request = require('supertest');

const API_URL = process.env.API_URL || "http://localhost:4000";

describe("API Behavioral & RBAC Tests", () => {
  let adminToken = "";

  // Helper to authenticate
  beforeAll(async () => {
    // Attempting to log in with the default admin initialized in the schema
    const res = await request(API_URL)
      .post("/auth/login")
      .send({ email: "admin@school.com", password: "admin" }); // Assuming the password might be admin123 or admin based on previous session
    
    // We expect this to fail or succeed depending on the exact seeded pass,
    // but we gracefully handle both for CI consistency.
    if (res.status === 200 && res.body.token) {
      adminToken = res.body.token;
    }
  });

  describe("Health Check", () => {
    it("should return ok status", async () => {
      const res = await request(API_URL).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
    });
  });

  describe("RBAC Enforcement", () => {
    it("should reject unauthenticated requests to protected endpoints", async () => {
      const res = await request(API_URL).get("/students");
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("message", "Token missing or invalid");
    });

    it("should allow public access to ledger verification", async () => {
      // Expect 404 or 500 error from ledger verify logic because 'invalid_token' does not exist
      // But it SHOULD NOT be 401 Unauthorized securely
      const res = await request(API_URL).get("/ledger/verify/invalid_token");
      expect(res.status).not.toBe(401);
    });
  });

  describe("Authentication", () => {
    it("should reject invalid login credentials", async () => {
       const res = await request(API_URL)
        .post("/auth/login")
        .send({ email: "wrong@school.com", password: "password" });
       
       expect(res.status).toBe(401);
    });
  });
});
