import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { config } from "../src/config/env.js";
import { resetAllRateLimiters } from "../src/middleware/rateLimitMiddleware.js";
import { createOtpForDepartment } from "../src/services/otpService.js";
import { resetDatabaseForTest } from "../src/services/store.js";

async function loginAs(app: ReturnType<typeof createApp>, departmentId: string) {
  let capturedOtp = "";
  createOtpForDepartment(departmentId, departmentId, {
    appConfig: { ...config, nodeEnv: "development" },
    logger: {
      printOtp: ({ otp }) => {
        capturedOtp = otp;
      },
    },
  });

  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/otp/verify")
    .send({ departmentId, otp: capturedOtp });
  expect(res.status).toBe(200);
  return agent;
}

describe("Role-Based Access Control (RBAC)", () => {
  beforeEach(() => {
    resetDatabaseForTest();
    resetAllRateLimiters();
  });

  it("blocks unauthenticated access to protected dashboard routes", async () => {
    const app = createApp();
    const res = await request(app).get("/api/dashboard/overview");
    expect(res.status).toBe(401);
  });

  it("grants admin (VET001) full access across all districts and write endpoints", async () => {
    const app = createApp();
    const admin = await loginAs(app, "VET001");

    const overview = await admin.get("/api/dashboard/overview");
    expect(overview.status).toBe(200);
    expect(overview.body.data.districts).toHaveLength(10);

    const labUpdate = await admin
      .patch("/api/dashboard/samples/LAB-MP-101")
      .send({ status: "Completed", result: "Negative" });
    expect(labUpdate.status).toBe(200);

    const alertCreate = await admin.post("/api/dashboard/alerts").send({
      title: "Admin Test Alert",
      description: "State-level surveillance dispatch",
      severity: "HIGH",
      location: "Indore",
    });
    expect(alertCreate.status).toBe(201);
  });

  it("scopes district_vet (VET002) to Bhopal and blocks cross-district and lab mutations", async () => {
    const app = createApp();
    const vet = await loginAs(app, "VET002");

    // Cases scoped to Bhopal only
    const bhopalCases = await vet.get("/api/dashboard/cases");
    expect(bhopalCases.status).toBe(200);
    expect(
      bhopalCases.body.data.cases.every((c: { district: string }) => c.district === "Bhopal"),
    ).toBe(true);

    // Explicit query for Indore is forbidden
    const indoreQuery = await vet.get("/api/dashboard/cases?district=Indore");
    expect(indoreQuery.status).toBe(403);

    // Can update Bhopal case (JS-MP-2002 is in Bhopal)
    const updateBhopal = await vet
      .patch("/api/dashboard/cases/JS-MP-2002")
      .send({ stage: 3 });
    expect(updateBhopal.status).toBe(200);

    // Cannot update Indore case (JS-MP-2001 is in Indore)
    const updateIndore = await vet
      .patch("/api/dashboard/cases/JS-MP-2001")
      .send({ stage: 4 });
    expect(updateIndore.status).toBe(403);

    // Cannot upload lab sample results
    const labAttempt = await vet
      .patch("/api/dashboard/samples/LAB-MP-102")
      .send({ status: "Completed" });
    expect(labAttempt.status).toBe(403);
  });

  it("allows lab_officer (LAB001) to manage lab samples but blocks non-lab mutations", async () => {
    const app = createApp();
    const lab = await loginAs(app, "LAB001");

    const samples = await lab.get("/api/dashboard/samples");
    expect(samples.status).toBe(200);
    expect(samples.body.data.samples).toHaveLength(10);

    const updateSample = await lab
      .patch("/api/dashboard/samples/LAB-MP-105")
      .send({ status: "Positive", result: "Positive — LSDV PCR confirmed" });
    expect(updateSample.status).toBe(200);
    expect(updateSample.body.data.sample.status).toBe("Positive");

    const verifySample = await lab.post("/api/dashboard/samples/LAB-MP-105/verify");
    expect(verifySample.status).toBe(200);
    expect(verifySample.body.data.sample.verified).toBe(true);

    // Forbidden on case updates, alert creation, and drug records
    const caseAttempt = await lab
      .patch("/api/dashboard/cases/JS-MP-2001")
      .send({ stage: 5 });
    expect(caseAttempt.status).toBe(403);

    const alertAttempt = await lab.post("/api/dashboard/alerts").send({
      title: "Unauthorized",
      description: "Lab officer cannot create alerts",
      severity: "LOW",
      location: "Ujjain",
    });
    expect(alertAttempt.status).toBe(403);

    const drugsAttempt = await lab.get("/api/dashboard/drugs");
    expect(drugsAttempt.status).toBe(403);
  });

  it("allows read_only (VIEW001) to read dashboard data but blocks all mutations", async () => {
    const app = createApp();
    const viewer = await loginAs(app, "VIEW001");

    const overview = await viewer.get("/api/dashboard/overview");
    expect(overview.status).toBe(200);

    const cases = await viewer.get("/api/dashboard/cases");
    expect(cases.status).toBe(200);

    // Every write action must return 403
    expect(
      (await viewer.patch("/api/dashboard/cases/JS-MP-2001").send({ stage: 4 })).status,
    ).toBe(403);
    expect(
      (await viewer.patch("/api/dashboard/samples/LAB-MP-101").send({ status: "Completed" })).status,
    ).toBe(403);
    expect(
      (
        await viewer.post("/api/dashboard/alerts").send({
          title: "Test",
          description: "Test alert description",
          severity: "LOW",
          location: "Dewas",
        })
      ).status,
    ).toBe(403);
    expect(
      (
        await viewer.post("/api/dashboard/reports").send({
          type: "Disease Surveillance",
          district: "all",
          disease: "all",
          animal: "all",
          from: "2026-09-01",
          to: "2026-09-30",
        })
      ).status,
    ).toBe(403);
  });
});
