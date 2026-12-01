import {
  DEMO_USERS,
  DISEASES,
  DISEASE_TRENDS_2021_2025,
  INITIAL_ALERTS,
  INITIAL_CASES,
  INITIAL_CLUSTERS,
  INITIAL_DRUG_RECORDS,
  INITIAL_REPORTS,
  INITIAL_SAMPLES,
  INITIAL_VACCINATIONS,
  LAST_UPDATED_LABEL,
  MP_DISTRICTS,
  type AlertRecord,
  type CaseRecord,
  type DiseaseDefinition,
  type DiseaseTrendPoint,
  type DistrictSeed,
  type DrugTreatmentRecord,
  type OutbreakCluster,
  type ReportRecord,
  type SampleRecord,
  type UserRecord,
  type VaccinationRecord,
} from "../data/seed.js";
import type { UserRole } from "../config/permissions.js";

export interface OtpRecord {
  departmentId: string;
  salt: string;
  hash: string;
  createdAt: number;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

export interface SessionRecord {
  tokenHash: string;
  departmentId: string;
  role: UserRole;
  district: string;
  createdAt: number;
  expiresAt: number;
  rememberDevice: boolean;
}

export interface InMemoryStore {
  seeded: boolean;
  lastUpdated: string;
  users: Map<string, UserRecord>;
  districts: DistrictSeed[];
  diseases: DiseaseDefinition[];
  cases: CaseRecord[];
  samples: SampleRecord[];
  vaccinations: VaccinationRecord[];
  clusters: OutbreakCluster[];
  alerts: AlertRecord[];
  drugs: DrugTreatmentRecord[];
  trends: Record<string, DiseaseTrendPoint[]>;
  reports: ReportRecord[];
  otps: Map<string, OtpRecord>;
  sessions: Map<string, SessionRecord>;
}

function clone<T>(val: T): T {
  return structuredClone(val);
}

export const store: InMemoryStore = {
  seeded: false,
  lastUpdated: LAST_UPDATED_LABEL,
  users: new Map(),
  districts: [],
  diseases: [],
  cases: [],
  samples: [],
  vaccinations: [],
  clusters: [],
  alerts: [],
  drugs: [],
  trends: {},
  reports: [],
  otps: new Map(),
  sessions: new Map(),
};

export function seedDatabase(force = false): void {
  if (store.seeded && !force) {
    return;
  }

  store.users.clear();
  for (const user of DEMO_USERS) {
    store.users.set(user.departmentId.toUpperCase(), clone(user));
  }

  store.districts = clone(MP_DISTRICTS);
  store.diseases = clone(DISEASES);
  store.cases = clone(INITIAL_CASES);
  store.samples = clone(INITIAL_SAMPLES);
  store.vaccinations = clone(INITIAL_VACCINATIONS);
  store.clusters = clone(INITIAL_CLUSTERS);
  store.alerts = clone(INITIAL_ALERTS);
  store.drugs = clone(INITIAL_DRUG_RECORDS);
  store.trends = clone(DISEASE_TRENDS_2021_2025);
  store.reports = clone(INITIAL_REPORTS);
  store.otps.clear();
  store.sessions.clear();
  store.lastUpdated = LAST_UPDATED_LABEL;
  store.seeded = true;
}

export function resetDatabaseForTest(): void {
  seedDatabase(true);
}
