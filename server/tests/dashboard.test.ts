import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { config } from "../src/config/env.js";
import { resetAllRateLimiters } from "../src/middleware/rateLimitMiddleware.js";
import { createOtpForDepartment } from "../src/services/otpService.js";
import { resetDatabaseForTest, store } from "../src/services/store.js";

async function loginAsAdmin(app: ReturnType<typeof createApp>) {
  let otp = "";
  createOtpForDepartment("VET001", "Dr. Rahul Sharma", {
    appConfig: { ...config, nodeEnv: "development" },
    logger: {
      printOtp: ({ otp: code }) => {
        otp = code;
      },
    },
  });
  const agent = request.agent(app);
  await agent.post("/api/auth/otp/verify").send({ departmentId: "VET001", otp });
  return agent;
}

describe("Madhya Pradesh Dummy Dataset & Computed KPIs", () => {
  beforeEach(() => {
    resetDatabaseForTest();
    resetAllRateLimiters();
  });

  it("seeds exact required Madhya Pradesh dummy dataset counts tagged as DEMO DATA", async () => {
    const app = createApp();
    const admin = await loginAsAdmin(app);

    const overview = await admin.get("/api/dashboard/overview");
    expect(overview.status).toBe(200);
    expect(overview.body.data.meta.demoData).toBe(true);
    expect(overview.body.data.meta.dataTag).toBe("DEMO DATA");
    expect(overview.body.data.districts).toHaveLength(10);
    expect(overview.body.data.diseases).toHaveLength(8);
    expect(Object.keys(overview.body.data.trends)).toHaveLength(8);
    expect(overview.body.data.trends.FMD).toHaveLength(5);

    const cases = await admin.get("/api/dashboard/cases");
    expect(cases.body.data.cases).toHaveLength(20);
    expect(cases.body.data.cases[0].dataTag).toBe("DEMO DATA");

    const samples = await admin.get("/api/dashboard/samples");
    expect(samples.body.data.samples).toHaveLength(10);

    const vaccination = await admin.get("/api/dashboard/vaccination");
    expect(vaccination.body.data.records).toHaveLength(15);
    expect(vaccination.body.data.districtCoverage).toHaveLength(10);

    const outbreaks = await admin.get("/api/dashboard/outbreaks");
    expect(outbreaks.body.data.clusters).toHaveLength(8);

    const alerts = await admin.get("/api/dashboard/alerts");
    expect(alerts.body.data.alerts).toHaveLength(10);

    const drugs = await admin.get("/api/dashboard/drugs");
    expect(drugs.body.data.records).toHaveLength(10);
  });

  it("calculates KPIs dynamically from underlying records", async () => {
    const app = createApp();
    const admin = await loginAsAdmin(app);

    const before = await admin.get("/api/dashboard/overview");
    const expectedActive = store.cases
      .filter((c) => c.status !== "Closed")
      .reduce((sum, c) => sum + c.affectedCount, 0);
    expect(before.body.data.kpis.activeCases).toBe(expectedActive);

    // Close case JS-MP-2001 (6 affected animals) -> activeCases KPI must decrease by 6
    await admin
      .patch("/api/dashboard/cases/JS-MP-2001")
      .send({ status: "Closed", stage: 6 });

    const after = await admin.get("/api/dashboard/overview");
    expect(after.body.data.kpis.activeCases).toBe(expectedActive - 6);
  });
});
