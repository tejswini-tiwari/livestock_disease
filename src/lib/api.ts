export type UserRole = "admin" | "district_vet" | "lab_officer" | "read_only";
export type RiskLevel = "High" | "Medium" | "Low";

export interface AuthUser {
  departmentId: string;
  name: string;
  role: UserRole;
  district: string;
  designation: string;
  email: string;
  permissions: string[];
  isDemoData: true;
  dataTag: "DEMO DATA";
}

export interface DistrictSummary {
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

export interface DiseaseInfo {
  code: string;
  name: string;
  localName: string;
  speciesAffected: string[];
  notifiable: boolean;
}

export interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  location: string;
  time: string;
  read: boolean;
  status: "Active" | "Resolved";
  isDemoData?: true;
  dataTag?: "DEMO DATA";
}

export interface CaseItem {
  id: string;
  animal: string;
  animalId: string;
  breed: string;
  diseaseCode: string;
  disease: string;
  location: string;
  district: string;
  risk: RiskLevel;
  status: "Awaiting Lab" | "Under Review" | "Verified" | "Closed";
  updated: string;
  daysAgo: number;
  stage: number;
  reportedBy: string;
  affectedCount: number;
  isDemoData?: true;
  dataTag?: "DEMO DATA";
}

export interface SampleItem {
  id: string;
  caseId: string;
  animalId: string;
  district: string;
  disease: string;
  diseaseCode: string;
  collected: string;
  lab: string;
  collectedBy: string;
  status: "Pending" | "Testing" | "Completed" | "Positive" | "Negative";
  result: string;
  verified: boolean;
  isDemoData?: true;
  dataTag?: "DEMO DATA";
}

export interface ClusterItem {
  id: string;
  diseaseCode: string;
  disease: string;
  district: string;
  area: string;
  cases: number;
  risk: RiskLevel;
  priority: "High Priority" | "Under Investigation" | "Resolved";
  updated: string;
  radius: number;
  x: number;
  y: number;
  isDemoData?: true;
  dataTag?: "DEMO DATA";
}

export interface DrugItem {
  id: string;
  animalId: string;
  species: string;
  medicine: string;
  dose: string;
  prescribed: string;
  withdrawal: string;
  remainingDays: number;
  status: "ACTIVE WITHDRAWAL" | "CLEARED" | "REVIEW REQUIRED";
  district: string;
  vet: string;
  isDemoData?: true;
  dataTag?: "DEMO DATA";
}

export interface VaccinationDistrictRow {
  district: string;
  target: number;
  vaccinated: number;
  due: number;
  overdue: number;
  coverage: number;
  status: "Good" | "Needs Attention" | "Priority";
}

export interface VaccinationDriveRecord {
  id: string;
  district: string;
  block: string;
  vaccineName: string;
  diseaseCode: string;
  species: string;
  targetAnimals: number;
  vaccinatedCount: number;
  dueCount: number;
  overdueCount: number;
  driveDate: string;
  officer: string;
}

export interface ReportItem {
  id: string;
  name: string;
  generated: string;
  type: string;
  district: string;
  status: "Ready" | "Processing";
}

export class ApiError extends Error {
  status: number;
  code: string;
  retryAfterSeconds: number | undefined;
  attemptsRemaining: number | undefined;

  constructor(
    status: number,
    code: string,
    message: string,
    extra?: { retryAfterSeconds?: number | undefined; attemptsRemaining?: number | undefined },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
    this.attemptsRemaining = extra?.attemptsRemaining;
  }
}

const API_BASE = (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const payload = (await res.json().catch(() => null)) as {
    success?: boolean;
    data?: T;
    error?: {
      code?: string;
      message?: string;
      retryAfterSeconds?: number;
      attemptsRemaining?: number;
    };
  } | null;

  if (!res.ok || !payload?.success) {
    throw new ApiError(
      res.status,
      payload?.error?.code ?? "REQUEST_FAILED",
      payload?.error?.message ?? `Request failed with status ${res.status}`,
      {
        retryAfterSeconds: payload?.error?.retryAfterSeconds,
        attemptsRemaining: payload?.error?.attemptsRemaining,
      },
    );
  }

  return payload.data as T;
}

// Auth APIs
export function requestOtpApi(departmentId: string) {
  return request<{
    departmentId: string;
    expiresInSeconds: number;
    resendCooldownSeconds: number;
  }>("/api/auth/otp/request", {
    method: "POST",
    body: JSON.stringify({ departmentId }),
  });
}

export function verifyOtpApi(payload: {
  departmentId: string;
  otp: string;
  rememberDevice?: boolean;
}) {
  return request<{ user: AuthUser }>("/api/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutApi() {
  return request<unknown>("/api/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUserApi() {
  return request<{ user: AuthUser }>("/api/auth/me");
}

// Dashboard APIs
export interface DashboardOverviewResponse {
  meta: {
    demoData: boolean;
    dataTag: string;
    state: string;
    scope: string;
    lastUpdated: string;
  };
  kpis: {
    totalLivestock: number;
    activeCases: number;
    activeCaseRecords: number;
    highRiskCases: number;
    vaccinationCoverage: number;
  };
  districts: DistrictSummary[];
  diseases: DiseaseInfo[];
  activeAlerts: AlertItem[];
  trends: Record<string, { year: string; cases: number }[]>;
  topRiskAreas: DistrictSummary[];
}

export function fetchOverviewApi(refresh = false) {
  const qs = refresh ? "?refresh=true" : "";
  return request<DashboardOverviewResponse>(`/api/dashboard/overview${qs}`);
}

export function fetchSurveillanceApi(params: {
  disease?: string;
  district?: string;
  animal?: string;
  days?: number;
}) {
  const sp = new URLSearchParams();
  if (params.disease) sp.set("disease", params.disease);
  if (params.district) sp.set("district", params.district);
  if (params.animal) sp.set("animal", params.animal);
  if (params.days != null) sp.set("days", String(params.days));
  return request<{
    reports: Array<{
      id: string;
      disease: string;
      diseaseName: string;
      district: string;
      animal: string;
      cases: number;
      risk: RiskLevel;
      lastReported: string;
      daysAgo: number;
      x: number;
      y: number;
    }>;
    totals: Array<{ code: string; name: string; cases: number }>;
    districts: DistrictSummary[];
    diseases: DiseaseInfo[];
  }>(`/api/dashboard/surveillance?${sp.toString()}`);
}

export function fetchCasesApi(params: {
  q?: string;
  disease?: string;
  district?: string;
  status?: string;
}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.disease) sp.set("disease", params.disease);
  if (params.district) sp.set("district", params.district);
  if (params.status) sp.set("status", params.status);
  return request<{
    cases: CaseItem[];
    totalCount: number;
    districts: DistrictSummary[];
    diseases: DiseaseInfo[];
  }>(`/api/dashboard/cases?${sp.toString()}`);
}

export function updateCaseApi(
  caseId: string,
  payload: { status?: CaseItem["status"]; stage?: number; risk?: RiskLevel },
) {
  return request<{ case: CaseItem }>(`/api/dashboard/cases/${caseId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function fetchSamplesApi() {
  return request<{
    samples: SampleItem[];
    kpis: {
      pending: number;
      testing: number;
      completed: number;
      positive: number;
    };
  }>("/api/dashboard/samples");
}

export function updateSampleApi(
  sampleId: string,
  payload: { status?: SampleItem["status"]; result?: string },
) {
  return request<{ sample: SampleItem }>(`/api/dashboard/samples/${sampleId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function verifySampleApi(sampleId: string) {
  return request<{ sample: SampleItem }>(
    `/api/dashboard/samples/${sampleId}/verify`,
    { method: "POST" },
  );
}

export function fetchVaccinationApi() {
  return request<{
    kpis: {
      totalVaccinated: number;
      totalTarget: number;
      coverage: number;
      due: number;
      overdue: number;
    };
    districtCoverage: VaccinationDistrictRow[];
    records: VaccinationDriveRecord[];
  }>("/api/dashboard/vaccination");
}

export function fetchOutbreaksApi() {
  return request<{
    clusters: ClusterItem[];
    kpis: {
      detected: number;
      highPriority: number;
      underInvestigation: number;
      resolved: number;
    };
  }>("/api/dashboard/outbreaks");
}

export function fetchAlertsApi() {
  return request<{
    alerts: AlertItem[];
    kpis: {
      activeAlerts: number;
      highPriority: number;
      unread: number;
      resolved: number;
    };
  }>("/api/dashboard/alerts");
}

export function markAlertReadApi(alertId: string) {
  return request<{ alert: AlertItem }>(
    `/api/dashboard/alerts/${alertId}/read`,
    { method: "PATCH" },
  );
}

export function createAlertApi(payload: {
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  location: string;
  audience?: string[];
  channels?: string[];
}) {
  return request<{ alert: AlertItem }>("/api/dashboard/alerts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchDrugsApi(status?: string) {
  const qs = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return request<{
    records: DrugItem[];
    kpis: {
      activeTreatments: number;
      withdrawalActive: number;
      highRiskMedicineUse: number;
      dueForClearance: number;
      cleared: number;
    };
  }>(`/api/dashboard/drugs${qs}`);
}

export function fetchRiskAnalysisApi() {
  return request<{
    currentRisk: string;
    assessedArea: string;
    primaryDistrict: string;
    primaryDisease: string;
    assessmentDate: string;
    recommendation: string;
    riskFactors: Array<{ label: string; level: RiskLevel; value: number }>;
    forecast: Array<{ day: string; score: number; band: RiskLevel }>;
  }>("/api/dashboard/risk-analysis");
}

export function fetchReportsApi() {
  return request<{
    reports: ReportItem[];
    summaryMetrics: {
      reportsAnalysed: number;
      confirmedCases: number;
      highRiskDistricts: number;
      vaccinationCoverage: string;
    };
  }>("/api/dashboard/reports");
}

export function createReportApi(payload: {
  type: string;
  district: string;
  disease: string;
  animal: string;
  from: string;
  to: string;
}) {
  return request<{ report: ReportItem }>("/api/dashboard/reports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
