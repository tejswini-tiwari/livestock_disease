import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { config } from "../src/config/env.js";
import { resetAllRateLimiters } from "../src/middleware/rateLimitMiddleware.js";
import {
  createOtpForDepartment,
  generateNumericOtp,
  hashOtp,
  verifyOtpForDepartment,
} from "../src/services/otpService.js";
import { resetDatabaseForTest, store } from "../src/services/store.js";

describe("OTP Authentication System", () => {
  beforeEach(() => {
    resetDatabaseForTest();
    resetAllRateLimiters();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.ENABLE_TEST_RATE_LIMIT;
  });

  it("generates cryptographically random 6-digit OTPs and hashes them before storing", () => {
    const otp = generateNumericOtp();
    expect(otp).toMatch(/^\d{6}$/);

    const printed: string[] = [];
    createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
      appConfig: { ...config, nodeEnv: "development" },
      logger: {
        printOtp: ({ otp: loggedOtp }) => {
          printed.push(loggedOtp);
        },
      },
    });

    expect(printed).toHaveLength(1);
    expect(printed[0]).toMatch(/^\d{6}$/);

    const storedRecord = store.otps.get("VET001");
    expect(storedRecord).toBeDefined();
    expect(storedRecord?.hash).not.toBe(printed[0]);
    expect(storedRecord?.hash).toBe(
      hashOtp("VET001", printed[0]!, storedRecord!.salt, config.otpSecret),
    );
  });

  it("never prints OTPs in production mode", () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    try {
      createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
        appConfig: { ...config, nodeEnv: "production", isProd: true, isDev: false },
      });
      expect(logSpy).not.toHaveBeenCalled();
    } finally {
      process.env.NODE_ENV = originalEnv;
    }
  });

  it("never returns the OTP in the POST /api/auth/otp/request response", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/auth/otp/request")
      .send({ departmentId: "VET001" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.departmentId).toBe("VET001");
    expect(res.body.data.expiresInSeconds).toBe(300);
    expect(res.body.data.resendCooldownSeconds).toBe(60);
    expect(JSON.stringify(res.body)).not.toMatch(/"otp"\s*:/i);
  });

  it("rejects unknown Department IDs", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/auth/otp/request")
      .send({ departmentId: "INVALID999" });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("USER_NOT_FOUND");
  });

  it("enforces a 60-second resend cooldown", async () => {
    let fakeNow = 1_700_000_000_000;
    createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
      now: () => fakeNow,
      appConfig: { ...config, nodeEnv: "test" },
    });

    fakeNow += 20_000; // 20s later -> still inside 60s cooldown
    expect(() =>
      createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
        now: () => fakeNow,
        appConfig: { ...config, nodeEnv: "test" },
      }),
    ).toThrow(/Please wait 40 seconds/i);

    fakeNow += 41_000; // 61s total -> allowed
    const res = createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
      now: () => fakeNow,
      appConfig: { ...config, nodeEnv: "test" },
    });
    expect(res.departmentId).toBe("VET001");
  });

  it("rejects expired OTPs after 5 minutes", () => {
    let fakeNow = 1_700_000_000_000;
    let capturedOtp = "";

    createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
      now: () => fakeNow,
      appConfig: { ...config, nodeEnv: "development" },
      logger: {
        printOtp: ({ otp }) => {
          capturedOtp = otp;
        },
      },
    });

    fakeNow += 5 * 60 * 1000 + 1; // 5m + 1ms
    expect(() =>
      verifyOtpForDepartment("VET001", capturedOtp, {
        now: () => fakeNow,
      }),
    ).toThrow(/expired/i);
    expect(store.otps.has("VET001")).toBe(false);
  });

  it("rejects invalid OTPs and locks out after 5 failed verification attempts", async () => {
    const app = createApp();
    let capturedOtp = "";
    createOtpForDepartment("VET002", "Dr. Priya Verma", {
      appConfig: { ...config, nodeEnv: "development" },
      logger: {
        printOtp: ({ otp }) => {
          capturedOtp = otp;
        },
      },
    });

    const wrongOtp = capturedOtp === "000000" ? "111111" : "000000";

    for (let attempt = 1; attempt <= 4; attempt++) {
      const res = await request(app)
        .post("/api/auth/otp/verify")
        .send({ departmentId: "VET002", otp: wrongOtp });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("INVALID_OTP");
      expect(res.body.error.attemptsRemaining).toBe(5 - attempt);
    }

    // 5th failed attempt invalidates OTP
    const fifth = await request(app)
      .post("/api/auth/otp/verify")
      .send({ departmentId: "VET002", otp: wrongOtp });
    expect(fifth.status).toBe(429);
    expect(fifth.body.error.code).toBe("OTP_MAX_ATTEMPTS");

    // Even the real OTP can no longer be used
    const afterLock = await request(app)
      .post("/api/auth/otp/verify")
      .send({ departmentId: "VET002", otp: capturedOtp });
    expect(afterLock.status).toBe(401);
    expect(afterLock.body.error.code).toBe("OTP_NOT_FOUND");
  });

  it("supports full login, prevents OTP reuse, sets HTTP-only cookie, and logs out all 4 demo users", async () => {
    const app = createApp();
    const expectedUsers = [
      { id: "VET001", role: "admin", district: "Indore" },
      { id: "VET002", role: "district_vet", district: "Bhopal" },
      { id: "LAB001", role: "lab_officer", district: "Ujjain" },
      { id: "VIEW001", role: "read_only", district: "Dewas" },
    ];

    for (const expected of expectedUsers) {
      let capturedOtp = "";
      createOtpForDepartment(expected.id, expected.id, {
        appConfig: { ...config, nodeEnv: "development" },
        logger: {
          printOtp: ({ otp }) => {
            capturedOtp = otp;
          },
        },
      });

      const agent = request.agent(app);

      const verifyRes = await agent
        .post("/api/auth/otp/verify")
        .send({ departmentId: expected.id, otp: capturedOtp });

      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.data.user.departmentId).toBe(expected.id);
      expect(verifyRes.body.data.user.role).toBe(expected.role);
      expect(verifyRes.body.data.user.district).toBe(expected.district);

      const setCookie = verifyRes.headers["set-cookie"]?.[0] ?? "";
      expect(setCookie).toContain("HttpOnly");
      expect(setCookie).toContain(config.cookieName);

      // OTP reuse must fail
      const reuseRes = await request(app)
        .post("/api/auth/otp/verify")
        .send({ departmentId: expected.id, otp: capturedOtp });
      expect(reuseRes.status).toBe(401);

      // /api/auth/me works with cookie
      const meRes = await agent.get("/api/auth/me");
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.departmentId).toBe(expected.id);

      // Logout destroys session
      const logoutRes = await agent.post("/api/auth/logout");
      expect(logoutRes.status).toBe(200);

      const afterLogout = await agent.get("/api/auth/me");
      expect(afterLogout.status).toBe(401);
    }
  });

  it("enforces rate limiting on OTP request endpoint when enabled", async () => {
    process.env.ENABLE_TEST_RATE_LIMIT = "true";
    resetAllRateLimiters();
    const app = createApp();

    for (let i = 0; i < 20; i++) {
      await request(app)
        .post("/api/auth/otp/request")
        .send({ departmentId: "NONEXISTENT" });
    }

    const blocked = await request(app)
      .post("/api/auth/otp/request")
      .send({ departmentId: "NONEXISTENT" });
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe("RATE_LIMIT_EXCEEDED");
  });
});
