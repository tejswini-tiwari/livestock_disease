import { Router } from "express";
import { z } from "zod";
import {
  alertsController,
  casesController,
  createAlertController,
  createReportController,
  drugsController,
  markAlertReadController,
  outbreaksController,
  overviewController,
  reportsController,
  riskAnalysisController,
  samplesController,
  surveillanceController,
  trendsController,
  updateCaseController,
  updateDrugController,
  updateOutbreakController,
  updateSampleController,
  vaccinationController,
  verifySampleController,
} from "../controllers/dashboardController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requirePermission } from "../middleware/rbacMiddleware.js";
import { validateBody } from "../middleware/validateMiddleware.js";

const updateCaseSchema = z.object({
  status: z.enum(["Awaiting Lab", "Under Review", "Verified", "Closed"]).optional(),
  stage: z.number().int().min(1).max(6).optional(),
  risk: z.enum(["High", "Medium", "Low"]).optional(),
});

const updateSampleSchema = z.object({
  status: z
    .enum(["Pending", "Testing", "Completed", "Positive", "Negative"])
    .optional(),
  result: z.string().trim().min(2).max(200).optional(),
});

const updateOutbreakSchema = z.object({
  priority: z.enum(["High Priority", "Under Investigation", "Resolved"]),
});

const createAlertSchema = z.object({
  title: z.string().trim().min(3, "Alert title is required.").max(120),
  description: z.string().trim().min(5, "Alert description is required.").max(500),
  severity: z.enum(["HIGH", "MEDIUM", "LOW"]),
  location: z.string().trim().min(2, "District location is required.").max(60),
  audience: z.array(z.string()).optional(),
  channels: z.array(z.string()).optional(),
});

const updateDrugSchema = z.object({
  status: z.enum(["ACTIVE WITHDRAWAL", "CLEARED", "REVIEW REQUIRED"]),
});

const createReportSchema = z.object({
  type: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(60),
  disease: z.string().trim().min(2).max(40),
  animal: z.string().trim().min(2).max(40),
  from: z.string().trim().min(4).max(30),
  to: z.string().trim().min(4).max(30),
});

export const dashboardRouter = Router();

dashboardRouter.use(authenticate);

dashboardRouter.get("/overview", requirePermission("dashboard:read"), overviewController);
dashboardRouter.get("/trends", requirePermission("dashboard:read"), trendsController);
dashboardRouter.get("/trends/:disease", requirePermission("dashboard:read"), trendsController);
dashboardRouter.get("/risk-analysis", requirePermission("dashboard:read"), riskAnalysisController);

dashboardRouter.get("/surveillance", requirePermission("surveillance:read"), surveillanceController);

dashboardRouter.get("/cases", requirePermission("cases:read"), casesController);
dashboardRouter.patch(
  "/cases/:id",
  requirePermission("cases:write"),
  validateBody(updateCaseSchema),
  updateCaseController,
);

dashboardRouter.get("/samples", requirePermission("samples:read"), samplesController);
dashboardRouter.patch(
  "/samples/:id",
  requirePermission("samples:write"),
  validateBody(updateSampleSchema),
  updateSampleController,
);
dashboardRouter.post(
  "/samples/:id/verify",
  requirePermission("samples:write"),
  verifySampleController,
);

dashboardRouter.get("/vaccination", requirePermission("vaccination:read"), vaccinationController);

dashboardRouter.get("/outbreaks", requirePermission("outbreaks:read"), outbreaksController);
dashboardRouter.patch(
  "/outbreaks/:id",
  requirePermission("outbreaks:write"),
  validateBody(updateOutbreakSchema),
  updateOutbreakController,
);

dashboardRouter.get("/alerts", requirePermission("alerts:read"), alertsController);
dashboardRouter.post(
  "/alerts",
  requirePermission("alerts:write"),
  validateBody(createAlertSchema),
  createAlertController,
);
dashboardRouter.patch(
  "/alerts/:id/read",
  requirePermission("alerts:write"),
  markAlertReadController,
);

dashboardRouter.get("/drugs", requirePermission("drugs:read"), drugsController);
dashboardRouter.patch(
  "/drugs/:id",
  requirePermission("drugs:write"),
  validateBody(updateDrugSchema),
  updateDrugController,
);

dashboardRouter.get("/reports", requirePermission("reports:read"), reportsController);
dashboardRouter.post(
  "/reports",
  requirePermission("reports:write"),
  validateBody(createReportSchema),
  createReportController,
);
