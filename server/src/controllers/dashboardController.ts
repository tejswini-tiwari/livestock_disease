import type { Request, Response } from "express";
import type {
  CaseStatus,
  ClusterPriority,
  DrugStatus,
  RiskLevel,
  SampleStatus,
} from "../data/seed.js";
import {
  createAlertRecord,
  generateReportRecord,
  getAlerts,
  getCases,
  getDashboardOverview,
  getDiseaseTrends,
  getDrugRecords,
  getOutbreaks,
  getReports,
  getRiskAnalysis,
  getSamples,
  getSurveillanceData,
  getVaccinationSummary,
  markAlertRead,
  refreshDashboardTimestamp,
  updateCaseRecord,
  updateDrugStatus,
  updateOutbreakPriority,
  updateSampleResult,
  verifySampleRecord,
} from "../services/dashboardService.js";

export function overviewController(req: Request, res: Response): void {
  if (req.query.refresh === "true") {
    refreshDashboardTimestamp();
  }
  const data = getDashboardOverview(req.user!);
  res.status(200).json({ success: true, data });
}

export function trendsController(req: Request, res: Response): void {
  const disease =
    typeof req.params.disease === "string" ? req.params.disease : undefined;
  const data = getDiseaseTrends(disease);
  res.status(200).json({ success: true, data });
}

export function surveillanceController(req: Request, res: Response): void {
  const disease =
    typeof req.query.disease === "string" ? req.query.disease : undefined;
  const district =
    typeof req.query.district === "string" ? req.query.district : undefined;
  const animal =
    typeof req.query.animal === "string" ? req.query.animal : undefined;
  const days =
    typeof req.query.days === "string"
      ? Number.parseInt(req.query.days, 10)
      : undefined;

  const data = getSurveillanceData(req.user!, {
    disease,
    district,
    animal,
    days: Number.isFinite(days) ? days : undefined,
  });
  res.status(200).json({ success: true, data });
}

export function casesController(req: Request, res: Response): void {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const disease =
    typeof req.query.disease === "string" ? req.query.disease : undefined;
  const district =
    typeof req.query.district === "string" ? req.query.district : undefined;
  const status =
    typeof req.query.status === "string" ? req.query.status : undefined;

  const data = getCases(req.user!, { q, disease, district, status });
  res.status(200).json({ success: true, data });
}

export function updateCaseController(req: Request, res: Response): void {
  const caseId = String(req.params.id ?? "");
  const body = req.body as {
    status?: CaseStatus;
    stage?: number;
    risk?: RiskLevel;
  };
  const updated = updateCaseRecord(req.user!, caseId, body);
  res.status(200).json({ success: true, data: { case: updated } });
}

export function samplesController(req: Request, res: Response): void {
  const data = getSamples(req.user!);
  res.status(200).json({ success: true, data });
}

export function updateSampleController(req: Request, res: Response): void {
  const sampleId = String(req.params.id ?? "");
  const body = req.body as { status?: SampleStatus; result?: string };
  const sample = updateSampleResult(sampleId, body);
  res.status(200).json({ success: true, data: { sample } });
}

export function verifySampleController(req: Request, res: Response): void {
  const sampleId = String(req.params.id ?? "");
  const sample = verifySampleRecord(sampleId);
  res.status(200).json({ success: true, data: { sample } });
}

export function vaccinationController(req: Request, res: Response): void {
  const data = getVaccinationSummary(req.user!);
  res.status(200).json({ success: true, data });
}

export function outbreaksController(req: Request, res: Response): void {
  const data = getOutbreaks(req.user!);
  res.status(200).json({ success: true, data });
}

export function updateOutbreakController(req: Request, res: Response): void {
  const clusterId = String(req.params.id ?? "");
  const { priority } = req.body as { priority: ClusterPriority };
  const cluster = updateOutbreakPriority(req.user!, clusterId, priority);
  res.status(200).json({ success: true, data: { cluster } });
}

export function alertsController(req: Request, res: Response): void {
  const data = getAlerts(req.user!);
  res.status(200).json({ success: true, data });
}

export function markAlertReadController(req: Request, res: Response): void {
  const alertId = String(req.params.id ?? "");
  const alert = markAlertRead(req.user!, alertId);
  res.status(200).json({ success: true, data: { alert } });
}

export function createAlertController(req: Request, res: Response): void {
  const body = req.body as {
    title: string;
    description: string;
    severity: "HIGH" | "MEDIUM" | "LOW";
    location: string;
    audience?: string[];
    channels?: string[];
  };
  const alert = createAlertRecord(req.user!, body);
  res.status(201).json({ success: true, data: { alert } });
}

export function drugsController(req: Request, res: Response): void {
  const status =
    typeof req.query.status === "string" ? req.query.status : undefined;
  const data = getDrugRecords(req.user!, status);
  res.status(200).json({ success: true, data });
}

export function updateDrugController(req: Request, res: Response): void {
  const recordId = String(req.params.id ?? "");
  const { status } = req.body as { status: DrugStatus };
  const record = updateDrugStatus(req.user!, recordId, status);
  res.status(200).json({ success: true, data: { record } });
}

export function riskAnalysisController(req: Request, res: Response): void {
  const data = getRiskAnalysis(req.user!);
  res.status(200).json({ success: true, data });
}

export function reportsController(req: Request, res: Response): void {
  const data = getReports(req.user!);
  res.status(200).json({ success: true, data });
}

export function createReportController(req: Request, res: Response): void {
  const body = req.body as {
    type: string;
    district: string;
    disease: string;
    animal: string;
    from: string;
    to: string;
  };
  const report = generateReportRecord(req.user!, body);
  res.status(201).json({ success: true, data: { report } });
}
