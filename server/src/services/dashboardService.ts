import { isDistrictScopedRole } from "../config/permissions.js";
import type {
  AlertRecord,
  CaseRecord,
  CaseStatus,
  ClusterPriority,
  DrugStatus,
  RiskLevel,
  SampleRecord,
  SampleStatus,
} from "../data/seed.js";
import { assertDistrictAccess } from "../middleware/rbacMiddleware.js";
import type { PublicUserProfile } from "./authService.js";
import { AppError } from "./otpService.js";
import { store } from "./store.js";

function formatNowIst(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const timePart = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
  return `${datePart} | ${timePart} IST`;
}

function formatDateIst(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function scopeListByDistrict<T extends { district: string }>(
  items: T[],
  user: PublicUserProfile,
  requestedDistrict?: string,
): T[] {
  if (requestedDistrict && requestedDistrict !== "all") {
    assertDistrictAccess(user, requestedDistrict);
  }
  const effectiveDistrict = isDistrictScopedRole(user.role)
    ? user.district
    : requestedDistrict && requestedDistrict !== "all"
      ? requestedDistrict
      : null;

  if (!effectiveDistrict) return items;
  return items.filter(
    (item) => item.district.toLowerCase() === effectiveDistrict.toLowerCase(),
  );
}

export interface ComputedDistrictSummary {
  id: string;
  name: string;
  division: string;
  x: number;
  y: number;
  risk: RiskLevel;
  activeCases: number;
  highRisk: number;
  vaccination: number;
  majorRisk: string;
  totalLivestock: number;
  livestockBreakdown: {
    cattle: number;
    buffalo: number;
    goat: number;
    sheep: number;
  };
  isDemoData: true;
  dataTag: "DEMO DATA";
}

export function computeDistrictSummaries(
  user?: PublicUserProfile,
): ComputedDistrictSummary[] {
  const districts =
    user && isDistrictScopedRole(user.role)
      ? store.districts.filter(
          (d) => d.name.toLowerCase() === user.district.toLowerCase(),
        )
      : store.districts;

  return districts.map((d) => {
    const districtCases = store.cases.filter(
      (c) =>
        c.district.toLowerCase() === d.name.toLowerCase() &&
        c.status !== "Closed",
    );
    const activeCases = districtCases.reduce(
      (sum, c) => sum + c.affectedCount,
      0,
    );
    const highRisk = districtCases
      .filter((c) => c.risk === "High")
      .reduce((sum, c) => sum + c.affectedCount, 0);

    const districtVaccinations = store.vaccinations.filter(
      (v) => v.district.toLowerCase() === d.name.toLowerCase(),
    );
    const targetSum = districtVaccinations.reduce(
      (sum, v) => sum + v.targetAnimals,
      0,
    );
    const vaccinatedSum = districtVaccinations.reduce(
      (sum, v) => sum + v.vaccinatedCount,
      0,
    );
    const vaccination =
      targetSum > 0 ? Math.round((vaccinatedSum / targetSum) * 100) : 0;

    let risk: RiskLevel = "Low";
    if (highRisk >= 5 || activeCases >= 9 || vaccination < 70) {
      risk = "High";
    } else if (activeCases >= 3 || vaccination < 82) {
      risk = "Medium";
    }

    const totalLivestock =
      d.livestockPopulation.cattle +
      d.livestockPopulation.buffalo +
      d.livestockPopulation.goat +
      d.livestockPopulation.sheep;

    return {
      id: d.id,
      name: d.name,
      division: d.division,
      x: d.x,
      y: d.y,
      risk,
      activeCases,
      highRisk,
      vaccination,
      majorRisk: d.majorRisk,
      totalLivestock,
      livestockBreakdown: { ...d.livestockPopulation },
      isDemoData: true,
      dataTag: "DEMO DATA",
    };
  });
}

export function getDashboardOverview(user: PublicUserProfile) {
  const districts = computeDistrictSummaries(user);
  const scopedCases = scopeListByDistrict(store.cases, user);
  const scopedVaccinations = scopeListByDistrict(store.vaccinations, user);
  const scopedAlerts = store.alerts.filter(
    (a) =>
      !isDistrictScopedRole(user.role) ||
      a.location.toLowerCase() === user.district.toLowerCase(),
  );

  const totalLivestock = districts.reduce(
    (sum, d) => sum + d.totalLivestock,
    0,
  );
  const activeCasesList = scopedCases.filter((c) => c.status !== "Closed");
  const activeCasesCount = activeCasesList.reduce(
    (sum, c) => sum + c.affectedCount,
    0,
  );
  const highRiskCount = activeCasesList
    .filter((c) => c.risk === "High")
    .reduce((sum, c) => sum + c.affectedCount, 0);

  const totalTarget = scopedVaccinations.reduce(
    (sum, v) => sum + v.targetAnimals,
    0,
  );
  const totalVaccinated = scopedVaccinations.reduce(
    (sum, v) => sum + v.vaccinatedCount,
    0,
  );
  const vaccinationCoverage =
    totalTarget > 0 ? Math.round((totalVaccinated / totalTarget) * 100) : 0;

  return {
    meta: {
      demoData: true,
      dataTag: "DEMO DATA" as const,
      state: "Madhya Pradesh",
      scope: isDistrictScopedRole(user.role)
        ? `${user.district} District`
        : "Madhya Pradesh (10 Monitored Districts)",
      lastUpdated: store.lastUpdated,
    },
    kpis: {
      totalLivestock,
      activeCases: activeCasesCount,
      activeCaseRecords: activeCasesList.length,
      highRiskCases: highRiskCount,
      vaccinationCoverage,
    },
    districts,
    diseases: store.diseases,
    activeAlerts: scopedAlerts.filter((a) => a.status === "Active"),
    trends: store.trends,
    topRiskAreas: [...districts]
      .sort((a, b) => b.activeCases - a.activeCases)
      .slice(0, 6),
  };
}

export function refreshDashboardTimestamp() {
  store.lastUpdated = formatNowIst();
  return { lastUpdated: store.lastUpdated };
}

export function getDiseaseTrends(diseaseCode?: string) {
  if (diseaseCode) {
    const code = diseaseCode.toUpperCase();
    return {
      disease: code,
      points: store.trends[code] ?? [],
      isDemoData: true,
    };
  }
  return {
    trends: store.trends,
    diseases: store.diseases,
    isDemoData: true,
  };
}

export function getSurveillanceData(
  user: PublicUserProfile,
  filters: {
    disease?: string;
    district?: string;
    animal?: string;
    days?: number;
  },
) {
  const days = filters.days ?? 30;
  const scopedCases = scopeListByDistrict(
    store.cases,
    user,
    filters.district,
  );

  const filtered = scopedCases.filter(
    (c) =>
      (!filters.disease ||
        filters.disease === "all" ||
        c.diseaseCode === filters.disease) &&
      (!filters.animal ||
        filters.animal === "all" ||
        c.animal === filters.animal) &&
      c.daysAgo <= days,
  );

  const reports = filtered.map((c) => {
    const dist = store.districts.find(
      (d) => d.name.toLowerCase() === c.district.toLowerCase(),
    );
    return {
      id: c.id,
      disease: c.diseaseCode,
      diseaseName: c.disease,
      district: c.district,
      animal: c.animal,
      cases: c.affectedCount,
      risk: c.risk,
      lastReported: c.updated,
      daysAgo: c.daysAgo,
      x: dist?.x ?? 400,
      y: dist?.y ?? 250,
      isDemoData: true,
      dataTag: "DEMO DATA" as const,
    };
  });

  const totals = store.diseases.map((d) => ({
    code: d.code,
    name: d.name,
    cases: reports
      .filter((r) => r.disease === d.code)
      .reduce((sum, r) => sum + r.cases, 0),
  }));

  return {
    reports,
    totals,
    districts: computeDistrictSummaries(user),
    diseases: store.diseases,
    meta: { demoData: true, state: "Madhya Pradesh" },
  };
}

export function getCases(
  user: PublicUserProfile,
  filters: {
    q?: string;
    disease?: string;
    district?: string;
    status?: string;
  },
) {
  const scoped = scopeListByDistrict(store.cases, user, filters.district);

  const rows = scoped.filter((c) => {
    const matchesQ =
      !filters.q ||
      c.id.toLowerCase().includes(filters.q.toLowerCase()) ||
      c.animalId.toLowerCase().includes(filters.q.toLowerCase()) ||
      c.location.toLowerCase().includes(filters.q.toLowerCase());

    const matchesDisease =
      !filters.disease ||
      filters.disease === "all" ||
      c.diseaseCode === filters.disease ||
      c.disease.toLowerCase().includes(filters.disease.toLowerCase());

    const matchesStatus =
      !filters.status ||
      filters.status === "all" ||
      c.status === filters.status;

    return matchesQ && matchesDisease && matchesStatus;
  });

  return {
    cases: rows,
    totalCount: rows.length,
    districts: computeDistrictSummaries(user),
    diseases: store.diseases,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function updateCaseRecord(
  user: PublicUserProfile,
  caseId: string,
  updates: {
    status?: CaseStatus;
    stage?: number;
    risk?: RiskLevel;
  },
): CaseRecord {
  const idx = store.cases.findIndex(
    (c) => c.id.toLowerCase() === caseId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(404, "CASE_NOT_FOUND", `Case "${caseId}" not found.`);
  }

  const record = store.cases[idx];
  assertDistrictAccess(user, record.district);

  const updated: CaseRecord = {
    ...record,
    status: updates.status ?? record.status,
    stage: updates.stage ?? record.stage,
    risk: updates.risk ?? record.risk,
    updated: formatDateIst(),
  };
  store.cases[idx] = updated;
  return updated;
}

export function getSamples(user: PublicUserProfile) {
  const samples = isDistrictScopedRole(user.role)
    ? store.samples.filter(
        (s) => s.district.toLowerCase() === user.district.toLowerCase(),
      )
    : store.samples;

  const kpis = {
    pending: samples.filter((s) => s.status === "Pending").length,
    testing: samples.filter((s) => s.status === "Testing").length,
    completed: samples.filter(
      (s) =>
        s.status === "Completed" ||
        s.status === "Positive" ||
        s.status === "Negative",
    ).length,
    positive: samples.filter((s) => s.status === "Positive").length,
  };

  return {
    samples,
    kpis,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function updateSampleResult(
  sampleId: string,
  updates: { status?: SampleStatus; result?: string },
): SampleRecord {
  const idx = store.samples.findIndex(
    (s) => s.id.toLowerCase() === sampleId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(404, "SAMPLE_NOT_FOUND", `Sample "${sampleId}" not found.`);
  }

  const existing = store.samples[idx];
  const updated: SampleRecord = {
    ...existing,
    status: updates.status ?? "Completed",
    result: updates.result ?? existing.result,
  };
  store.samples[idx] = updated;
  return updated;
}

export function verifySampleRecord(sampleId: string): SampleRecord {
  const idx = store.samples.findIndex(
    (s) => s.id.toLowerCase() === sampleId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(404, "SAMPLE_NOT_FOUND", `Sample "${sampleId}" not found.`);
  }
  store.samples[idx] = {
    ...store.samples[idx],
    verified: true,
  };
  return store.samples[idx];
}

export function getVaccinationSummary(user: PublicUserProfile) {
  const records = scopeListByDistrict(store.vaccinations, user);
  const districtsToAggregate = isDistrictScopedRole(user.role)
    ? store.districts.filter(
        (d) => d.name.toLowerCase() === user.district.toLowerCase(),
      )
    : store.districts;

  const districtCoverage = districtsToAggregate.map((d) => {
    const distRows = records.filter(
      (r) => r.district.toLowerCase() === d.name.toLowerCase(),
    );
    const target = distRows.reduce((s, r) => s + r.targetAnimals, 0);
    const vaccinated = distRows.reduce((s, r) => s + r.vaccinatedCount, 0);
    const due = distRows.reduce((s, r) => s + r.dueCount, 0);
    const overdue = distRows.reduce((s, r) => s + r.overdueCount, 0);
    const coverage = target > 0 ? Math.round((vaccinated / target) * 100) : 0;

    let status: "Good" | "Needs Attention" | "Priority" = "Good";
    if (coverage < 72) status = "Priority";
    else if (coverage < 82) status = "Needs Attention";

    return {
      district: d.name,
      target,
      vaccinated,
      due,
      overdue,
      coverage,
      status,
    };
  });

  const totalTarget = districtCoverage.reduce((s, r) => s + r.target, 0);
  const totalVaccinated = districtCoverage.reduce(
    (s, r) => s + r.vaccinated,
    0,
  );
  const totalDue = districtCoverage.reduce((s, r) => s + r.due, 0);
  const totalOverdue = districtCoverage.reduce((s, r) => s + r.overdue, 0);
  const overallCoverage =
    totalTarget > 0 ? Math.round((totalVaccinated / totalTarget) * 100) : 0;

  return {
    kpis: {
      totalVaccinated,
      totalTarget,
      coverage: overallCoverage,
      due: totalDue,
      overdue: totalOverdue,
    },
    districtCoverage,
    records,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function getOutbreaks(user: PublicUserProfile) {
  const clusters = scopeListByDistrict(store.clusters, user).map((c) => {
    const dist = store.districts.find(
      (d) => d.name.toLowerCase() === c.district.toLowerCase(),
    );
    return {
      ...c,
      x: dist?.x ?? 400,
      y: dist?.y ?? 250,
    };
  });

  const kpis = {
    detected: clusters.length,
    highPriority: clusters.filter((c) => c.priority === "High Priority").length,
    underInvestigation: clusters.filter(
      (c) => c.priority === "Under Investigation",
    ).length,
    resolved: clusters.filter((c) => c.priority === "Resolved").length,
  };

  return {
    clusters,
    kpis,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function updateOutbreakPriority(
  user: PublicUserProfile,
  clusterId: string,
  priority: ClusterPriority,
) {
  const idx = store.clusters.findIndex(
    (c) => c.id.toLowerCase() === clusterId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(
      404,
      "CLUSTER_NOT_FOUND",
      `Cluster "${clusterId}" not found.`,
    );
  }
  assertDistrictAccess(user, store.clusters[idx].district);
  store.clusters[idx] = {
    ...store.clusters[idx],
    priority,
    updated: formatDateIst(),
  };
  return store.clusters[idx];
}

export function getAlerts(user: PublicUserProfile) {
  const alerts = isDistrictScopedRole(user.role)
    ? store.alerts.filter(
        (a) => a.location.toLowerCase() === user.district.toLowerCase(),
      )
    : store.alerts;

  const kpis = {
    activeAlerts: alerts.filter((a) => a.status === "Active").length,
    highPriority: alerts.filter(
      (a) => a.status === "Active" && a.severity === "HIGH",
    ).length,
    unread: alerts.filter((a) => !a.read).length,
    resolved: alerts.filter((a) => a.status === "Resolved").length,
  };

  return {
    alerts,
    kpis,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function markAlertRead(user: PublicUserProfile, alertId: string): AlertRecord {
  const idx = store.alerts.findIndex(
    (a) => a.id.toLowerCase() === alertId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(404, "ALERT_NOT_FOUND", `Alert "${alertId}" not found.`);
  }
  assertDistrictAccess(user, store.alerts[idx].location);
  store.alerts[idx] = { ...store.alerts[idx], read: true };
  return store.alerts[idx];
}

export function createAlertRecord(
  user: PublicUserProfile,
  payload: {
    title: string;
    description: string;
    severity: "HIGH" | "MEDIUM" | "LOW";
    location: string;
    audience?: string[];
    channels?: string[];
  },
): AlertRecord {
  assertDistrictAccess(user, payload.location);

  const nextNum = 3001 + store.alerts.length;
  const created: AlertRecord = {
    isDemoData: true,
    dataTag: "DEMO DATA",
    id: `ALT-MP-${nextNum}`,
    title: payload.title,
    description: payload.description,
    severity: payload.severity,
    location: payload.location,
    time: formatNowIst(),
    read: false,
    status: "Active",
    audience: payload.audience,
    channels: payload.channels,
  };

  store.alerts.unshift(created);
  return created;
}

export function getDrugRecords(
  user: PublicUserProfile,
  statusFilter?: string,
) {
  const scoped = scopeListByDistrict(store.drugs, user);
  const records =
    statusFilter && statusFilter !== "all"
      ? scoped.filter((r) => r.status === statusFilter)
      : scoped;

  const kpis = {
    activeTreatments: scoped.length,
    withdrawalActive: scoped.filter((r) => r.status === "ACTIVE WITHDRAWAL")
      .length,
    highRiskMedicineUse: scoped.filter((r) => r.status === "REVIEW REQUIRED")
      .length,
    dueForClearance: scoped.filter(
      (r) => r.remainingDays > 0 && r.remainingDays <= 2,
    ).length,
    cleared: scoped.filter((r) => r.status === "CLEARED").length,
  };

  return {
    records,
    kpis,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function updateDrugStatus(
  user: PublicUserProfile,
  recordId: string,
  status: DrugStatus,
) {
  const idx = store.drugs.findIndex(
    (r) =>
      r.id.toLowerCase() === recordId.toLowerCase() ||
      r.animalId.toLowerCase() === recordId.toLowerCase(),
  );
  if (idx === -1) {
    throw new AppError(
      404,
      "DRUG_RECORD_NOT_FOUND",
      `Drug treatment record "${recordId}" not found.`,
    );
  }
  assertDistrictAccess(user, store.drugs[idx].district);
  store.drugs[idx] = {
    ...store.drugs[idx],
    status,
    remainingDays: status === "CLEARED" ? 0 : store.drugs[idx].remainingDays,
    withdrawal: status === "CLEARED" ? "Completed" : store.drugs[idx].withdrawal,
  };
  return store.drugs[idx];
}

export function getRiskAnalysis(user: PublicUserProfile) {
  const districts = computeDistrictSummaries(user);
  const topDistrict = [...districts].sort(
    (a, b) => b.activeCases - a.activeCases,
  )[0];
  const clusters = scopeListByDistrict(store.clusters, user);
  const vacSummary = getVaccinationSummary(user);

  const highClusters = clusters.filter((c) => c.risk === "High").length;
  const prevOutbreakScore = Math.min(95, 45 + highClusters * 8);
  const densityScore = 76;
  const recentCaseScore = Math.min(
    90,
    Math.round(((topDistrict?.activeCases ?? 4) / 12) * 80),
  );
  const weatherScore = 54;
  const vacGapScore = Math.max(15, 100 - vacSummary.kpis.coverage);

  const toLevel = (v: number): RiskLevel =>
    v >= 70 ? "High" : v >= 45 ? "Medium" : "Low";

  const riskFactors = [
    {
      label: "Previous Outbreaks",
      level: toLevel(prevOutbreakScore),
      value: prevOutbreakScore,
    },
    {
      label: "Animal Density",
      level: toLevel(densityScore),
      value: densityScore,
    },
    {
      label: "Recent Cases",
      level: toLevel(recentCaseScore),
      value: recentCaseScore,
    },
    {
      label: "Weather Conditions",
      level: toLevel(weatherScore),
      value: weatherScore,
    },
    {
      label: "Vaccination Gap",
      level: toLevel(vacGapScore),
      value: vacGapScore,
    },
  ];

  const avgScore = Math.round(
    riskFactors.reduce((sum, f) => sum + f.value, 0) / riskFactors.length,
  );
  const overallRisk: RiskLevel = toLevel(avgScore);

  const forecast = [
    { day: "01 Oct", score: Math.min(95, avgScore + 8), band: "High" },
    { day: "02 Oct", score: Math.min(95, avgScore + 11), band: "High" },
    { day: "03 Oct", score: Math.max(30, avgScore + 2), band: "Medium" },
    { day: "04 Oct", score: Math.max(30, avgScore - 4), band: "Medium" },
    { day: "05 Oct", score: Math.max(25, avgScore - 8), band: "Medium" },
    { day: "06 Oct", score: Math.max(20, avgScore - 15), band: "Medium" },
    { day: "07 Oct", score: Math.max(15, avgScore - 24), band: "Low" },
  ].map((pt) => ({ ...pt, band: toLevel(pt.score) }));

  return {
    currentRisk: overallRisk.toUpperCase(),
    assessedArea: topDistrict ? `${topDistrict.name} (${topDistrict.division})` : "Madhya Pradesh",
    primaryDistrict: topDistrict?.name ?? "Indore",
    primaryDisease:
      store.diseases.find((d) => d.code === topDistrict?.majorRisk)?.name ??
      "Lumpy Skin Disease",
    assessmentDate: "30 Sep 2026",
    recommendation:
      "Prioritize ring vaccination and veterinary field verification in high-risk Malwa and Bhopal dairy belts.",
    riskFactors,
    forecast,
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function getReports(user: PublicUserProfile) {
  const reports = isDistrictScopedRole(user.role)
    ? store.reports.filter(
        (r) =>
          r.district === "All Districts" ||
          r.district.toLowerCase() === user.district.toLowerCase(),
      )
    : store.reports;

  const overview = getDashboardOverview(user);
  return {
    reports,
    summaryMetrics: {
      reportsAnalysed: store.cases.length + store.samples.length + store.vaccinations.length,
      confirmedCases: overview.kpis.activeCases,
      highRiskDistricts: overview.districts.filter((d) => d.risk === "High").length,
      vaccinationCoverage: `${overview.kpis.vaccinationCoverage}%`,
    },
    meta: { demoData: true, dataTag: "DEMO DATA" as const },
  };
}

export function generateReportRecord(
  user: PublicUserProfile,
  payload: {
    type: string;
    district: string;
    disease: string;
    animal: string;
    from: string;
    to: string;
  },
) {
  assertDistrictAccess(user, payload.district);

  const reportName =
    payload.district === "all"
      ? `${payload.type} — Madhya Pradesh`
      : `${payload.type} — ${payload.district}`;

  const created = {
    isDemoData: true as const,
    dataTag: "DEMO DATA" as const,
    id: `RPT-MP-${String(store.reports.length + 1).padStart(2, "0")}`,
    name: reportName,
    generated: formatDateIst(),
    type: payload.type,
    district: payload.district === "all" ? "All Districts" : payload.district,
    status: "Ready" as const,
  };

  store.reports.unshift(created);
  return created;
}
