/**
 * JeevSarthi prototype data.
 * All values below are DEMONSTRATION DATA created for a Smart India Hackathon
 * 2026 prototype. They are not official or live government figures.
 */

export type Risk = "High" | "Medium" | "Low";

export const LAST_UPDATED = "30 Sep 2026 | 14:30 IST";

export const DISEASES = [
  { code: "FMD", name: "Foot and Mouth Disease" },
  { code: "LSD", name: "Lumpy Skin Disease" },
  { code: "HS", name: "Haemorrhagic Septicaemia" },
  { code: "PPR", name: "Peste des Petits Ruminants" },
] as const;

export const ANIMALS = ["Cow", "Buffalo", "Goat", "Sheep"] as const;

export const ANIMAL_DISEASE_MAP: Record<string, string[]> = {
  Cow: ["FMD", "LSD", "HS"],
  Buffalo: ["FMD", "LSD", "HS"],
  Goat: ["PPR", "Goat Pox", "Enterotoxaemia"],
  Sheep: ["PPR", "Sheep Pox", "Enterotoxaemia"],
};

export interface DistrictPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  risk: Risk;
  activeCases: number;
  highRisk: number;
  vaccination: number;
  majorRisk: string;
}

/** Marker coordinates are laid out on the 800x500 stylised state map. */
export const DISTRICTS: DistrictPoint[] = [
  { id: "amravati", name: "Amravati", x: 520, y: 175, risk: "High", activeCases: 18, highRisk: 5, vaccination: 73, majorRisk: "LSD" },
  { id: "nagpur", name: "Nagpur", x: 620, y: 175, risk: "Medium", activeCases: 12, highRisk: 3, vaccination: 81, majorRisk: "FMD" },
  { id: "yavatmal", name: "Yavatmal", x: 530, y: 255, risk: "High", activeCases: 16, highRisk: 4, vaccination: 68, majorRisk: "LSD" },
  { id: "nanded", name: "Nanded", x: 480, y: 300, risk: "Medium", activeCases: 9, highRisk: 2, vaccination: 76, majorRisk: "PPR" },
  { id: "latur", name: "Latur", x: 430, y: 320, risk: "Medium", activeCases: 11, highRisk: 2, vaccination: 74, majorRisk: "HS" },
  { id: "solapur", name: "Solapur", x: 320, y: 350, risk: "Low", activeCases: 5, highRisk: 0, vaccination: 88, majorRisk: "FMD" },
  { id: "pune", name: "Pune", x: 215, y: 300, risk: "Low", activeCases: 6, highRisk: 1, vaccination: 90, majorRisk: "FMD" },
  { id: "nashik", name: "Nashik", x: 200, y: 210, risk: "Medium", activeCases: 10, highRisk: 2, vaccination: 79, majorRisk: "LSD" },
  { id: "jalgaon", name: "Jalgaon", x: 330, y: 160, risk: "High", activeCases: 14, highRisk: 4, vaccination: 66, majorRisk: "FMD" },
  { id: "dhule", name: "Dhule", x: 250, y: 150, risk: "Medium", activeCases: 8, highRisk: 1, vaccination: 72, majorRisk: "HS" },
  { id: "nandurbar", name: "Nandurbar", x: 200, y: 128, risk: "Medium", activeCases: 7, highRisk: 1, vaccination: 70, majorRisk: "PPR" },
  { id: "aurangabad", name: "Chh. Sambhajinagar", x: 330, y: 230, risk: "Medium", activeCases: 13, highRisk: 3, vaccination: 75, majorRisk: "LSD" },
  { id: "beed", name: "Beed", x: 355, y: 300, risk: "Low", activeCases: 4, highRisk: 0, vaccination: 84, majorRisk: "HS" },
  { id: "akola", name: "Akola", x: 470, y: 198, risk: "High", activeCases: 15, highRisk: 4, vaccination: 69, majorRisk: "LSD" },
  { id: "buldhana", name: "Buldhana", x: 420, y: 192, risk: "Medium", activeCases: 9, highRisk: 2, vaccination: 77, majorRisk: "FMD" },
  { id: "wardha", name: "Wardha", x: 580, y: 215, risk: "Low", activeCases: 3, highRisk: 0, vaccination: 86, majorRisk: "FMD" },
  { id: "chandrapur", name: "Chandrapur", x: 620, y: 272, risk: "Medium", activeCases: 8, highRisk: 1, vaccination: 73, majorRisk: "PPR" },
  { id: "gadchiroli", name: "Gadchiroli", x: 678, y: 290, risk: "Low", activeCases: 2, highRisk: 0, vaccination: 82, majorRisk: "HS" },
  { id: "bhandara", name: "Bhandara", x: 668, y: 176, risk: "Low", activeCases: 3, highRisk: 0, vaccination: 87, majorRisk: "FMD" },
  { id: "kolhapur", name: "Kolhapur", x: 235, y: 398, risk: "Low", activeCases: 4, highRisk: 1, vaccination: 91, majorRisk: "FMD" },
  { id: "sangli", name: "Sangli", x: 268, y: 380, risk: "Low", activeCases: 3, highRisk: 0, vaccination: 89, majorRisk: "HS" },
  { id: "satara", name: "Satara", x: 215, y: 348, risk: "Low", activeCases: 5, highRisk: 1, vaccination: 85, majorRisk: "FMD" },
  { id: "ratnagiri", name: "Ratnagiri", x: 152, y: 358, risk: "Low", activeCases: 2, highRisk: 0, vaccination: 83, majorRisk: "PPR" },
  { id: "raigad", name: "Raigad", x: 142, y: 300, risk: "Low", activeCases: 3, highRisk: 0, vaccination: 80, majorRisk: "HS" },
  { id: "thane", name: "Thane", x: 130, y: 238, risk: "Medium", activeCases: 7, highRisk: 1, vaccination: 78, majorRisk: "LSD" },
  { id: "palghar", name: "Palghar", x: 112, y: 202, risk: "Medium", activeCases: 6, highRisk: 1, vaccination: 76, majorRisk: "LSD" },
  { id: "ahmednagar", name: "Ahilyanagar", x: 275, y: 270, risk: "Medium", activeCases: 10, highRisk: 2, vaccination: 79, majorRisk: "FMD" },
  { id: "parbhani", name: "Parbhani", x: 420, y: 265, risk: "Medium", activeCases: 8, highRisk: 2, vaccination: 71, majorRisk: "PPR" },
];

/** Simplified, stylised outline of Maharashtra (viewBox 0 0 800 500). */
export const MP_MAP_PATH =
  "M350,48 L415,62 L442,108 L412,148 L475,168 L538,150 L620,162 L718,175 L698,238 L652,272 L608,336 L552,365 L478,342 L422,378 L335,365 L258,382 L170,358 L112,302 L100,235 L155,192 L228,178 L285,152 L338,118 Z";

export const MP_REGION_LABELS = [
  { x: 185, y: 215, label: "Malwa" },
  { x: 430, y: 175, label: "Bundelkhand" },
  { x: 615, y: 245, label: "Baghelkhand" },
  { x: 495, y: 325, label: "Mahakoshal" },
];

export const MAHARASHTRA_PATH =
  "M60,152 L118,112 L188,122 L236,96 L300,112 L352,86 L420,96 L470,72 L540,86 L600,70 L662,96 L722,122 L742,172 L702,216 L722,266 L682,302 L620,302 L580,336 L520,330 L470,360 L430,342 L380,372 L330,400 L300,440 L250,430 L214,390 L180,360 L150,300 L110,270 L80,216 Z";

export const KPIS = [
  { label: "Total Livestock", value: "1,24,580", sub: "Registered animals", icon: "beef" as const },
  { label: "Active Cases", value: "328", sub: "Under monitoring", icon: "activity" as const },
  { label: "High-Risk Cases", value: "47", sub: "Priority attention", icon: "alert" as const },
  { label: "Vaccination Coverage", value: "78%", sub: "Current coverage", icon: "syringe" as const },
];

export interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  location: string;
  time: string;
  read: boolean;
  status: "Active" | "Resolved";
}

export const ALERTS: AlertItem[] = [
  {
    id: "ALT-2041",
    title: "Disease Cluster Detected",
    description: "12 suspected cases identified within the monitored area.",
    severity: "HIGH",
    location: "Amravati",
    time: "30 Sep 2026, 13:10 IST",
    read: false,
    status: "Active",
  },
  {
    id: "ALT-2040",
    title: "Low Vaccination Coverage",
    description: "Vaccination coverage below the target threshold for this quarter.",
    severity: "MEDIUM",
    location: "Yavatmal",
    time: "30 Sep 2026, 11:45 IST",
    read: false,
    status: "Active",
  },
  {
    id: "ALT-2039",
    title: "Drug Withdrawal Alert",
    description: "3 animals are currently under an active withdrawal period.",
    severity: "HIGH",
    location: "Akola",
    time: "30 Sep 2026, 09:20 IST",
    read: false,
    status: "Active",
  },
  {
    id: "ALT-2038",
    title: "Sample Backlog at District Laboratory",
    description: "24 samples are pending processing beyond the standard turnaround.",
    severity: "MEDIUM",
    location: "Nagpur",
    time: "29 Sep 2026, 17:05 IST",
    read: true,
    status: "Active",
  },
  {
    id: "ALT-2035",
    title: "FMD Ring Vaccination Completed",
    description: "Response action closed for the reported cluster.",
    severity: "LOW",
    location: "Jalgaon",
    time: "28 Sep 2026, 15:30 IST",
    read: true,
    status: "Resolved",
  },
];

export const DISEASE_TREND: Record<string, { year: string; cases: number }[]> = {
  FMD: [
    { year: "2021", cases: 340 },
    { year: "2022", cases: 410 },
    { year: "2023", cases: 286 },
    { year: "2024", cases: 352 },
    { year: "2025", cases: 298 },
  ],
  LSD: [
    { year: "2021", cases: 120 },
    { year: "2022", cases: 480 },
    { year: "2023", cases: 620 },
    { year: "2024", cases: 505 },
    { year: "2025", cases: 430 },
  ],
  HS: [
    { year: "2021", cases: 210 },
    { year: "2022", cases: 185 },
    { year: "2023", cases: 240 },
    { year: "2024", cases: 198 },
    { year: "2025", cases: 176 },
  ],
  PPR: [
    { year: "2021", cases: 265 },
    { year: "2022", cases: 302 },
    { year: "2023", cases: 278 },
    { year: "2024", cases: 330 },
    { year: "2025", cases: 289 },
  ],
};

export interface SurveillanceReport {
  id: string;
  disease: string;
  district: string;
  animal: string;
  cases: number;
  risk: Risk;
  lastReported: string;
  daysAgo: number;
}

export const SURVEILLANCE: SurveillanceReport[] = [
  { id: "SR-5101", disease: "LSD", district: "Amravati", animal: "Cow", cases: 18, risk: "High", lastReported: "30 Sep 2026", daysAgo: 0 },
  { id: "SR-5102", disease: "LSD", district: "Akola", animal: "Buffalo", cases: 11, risk: "High", lastReported: "29 Sep 2026", daysAgo: 1 },
  { id: "SR-5103", disease: "FMD", district: "Jalgaon", animal: "Cow", cases: 14, risk: "High", lastReported: "29 Sep 2026", daysAgo: 1 },
  { id: "SR-5104", disease: "FMD", district: "Nashik", animal: "Buffalo", cases: 6, risk: "Medium", lastReported: "28 Sep 2026", daysAgo: 2 },
  { id: "SR-5105", disease: "PPR", district: "Nanded", animal: "Goat", cases: 9, risk: "Medium", lastReported: "27 Sep 2026", daysAgo: 3 },
  { id: "SR-5106", disease: "PPR", district: "Parbhani", animal: "Sheep", cases: 8, risk: "Medium", lastReported: "26 Sep 2026", daysAgo: 4 },
  { id: "SR-5107", disease: "HS", district: "Latur", animal: "Buffalo", cases: 7, risk: "Medium", lastReported: "25 Sep 2026", daysAgo: 5 },
  { id: "SR-5108", disease: "HS", district: "Beed", animal: "Cow", cases: 4, risk: "Low", lastReported: "22 Sep 2026", daysAgo: 8 },
  { id: "SR-5109", disease: "LSD", district: "Yavatmal", animal: "Cow", cases: 12, risk: "High", lastReported: "30 Sep 2026", daysAgo: 0 },
  { id: "SR-5110", disease: "FMD", district: "Pune", animal: "Cow", cases: 5, risk: "Low", lastReported: "18 Sep 2026", daysAgo: 12 },
  { id: "SR-5111", disease: "PPR", district: "Solapur", animal: "Goat", cases: 6, risk: "Low", lastReported: "12 Sep 2026", daysAgo: 18 },
  { id: "SR-5112", disease: "HS", district: "Nagpur", animal: "Buffalo", cases: 6, risk: "Medium", lastReported: "24 Sep 2026", daysAgo: 6 },
];

export interface Cluster {
  id: string;
  disease: string;
  district: string;
  area: string;
  cases: number;
  risk: Risk;
  priority: "High Priority" | "Under Investigation" | "Resolved";
  updated: string;
  radius: number;
}

export const CLUSTERS: Cluster[] = [
  { id: "JS-1048", disease: "Lumpy Skin Disease", district: "Amravati", area: "Chandur Bazar Village Cluster", cases: 12, risk: "High", priority: "High Priority", updated: "30 Sep 2026", radius: 34 },
  { id: "JS-1049", disease: "Lumpy Skin Disease", district: "Akola", area: "Balapur Block Cluster", cases: 9, risk: "High", priority: "High Priority", updated: "30 Sep 2026", radius: 28 },
  { id: "JS-1050", disease: "Foot and Mouth Disease", district: "Jalgaon", area: "Bhusawal Rural Cluster", cases: 11, risk: "High", priority: "High Priority", updated: "29 Sep 2026", radius: 30 },
  { id: "JS-1051", disease: "Lumpy Skin Disease", district: "Yavatmal", area: "Pusad Village Cluster", cases: 8, risk: "High", priority: "Under Investigation", updated: "29 Sep 2026", radius: 26 },
  { id: "JS-1052", disease: "Peste des Petits Ruminants", district: "Nanded", area: "Kandhar Block Cluster", cases: 7, risk: "Medium", priority: "Under Investigation", updated: "28 Sep 2026", radius: 24 },
  { id: "JS-1053", disease: "Haemorrhagic Septicaemia", district: "Latur", area: "Ausa Village Cluster", cases: 6, risk: "Medium", priority: "Under Investigation", updated: "28 Sep 2026", radius: 22 },
  { id: "JS-1054", disease: "Foot and Mouth Disease", district: "Nashik", area: "Dindori Block Cluster", cases: 5, risk: "Medium", priority: "Under Investigation", updated: "27 Sep 2026", radius: 22 },
  { id: "JS-1055", disease: "Peste des Petits Ruminants", district: "Parbhani", area: "Jintur Village Cluster", cases: 5, risk: "Medium", priority: "High Priority", updated: "27 Sep 2026", radius: 20 },
  { id: "JS-1056", disease: "Lumpy Skin Disease", district: "Nagpur", area: "Katol Rural Cluster", cases: 4, risk: "Medium", priority: "High Priority", updated: "26 Sep 2026", radius: 20 },
  { id: "JS-1057", disease: "Foot and Mouth Disease", district: "Pune", area: "Junnar Block Cluster", cases: 3, risk: "Low", priority: "Resolved", updated: "24 Sep 2026", radius: 18 },
  { id: "JS-1058", disease: "Haemorrhagic Septicaemia", district: "Kolhapur", area: "Shirol Village Cluster", cases: 3, risk: "Low", priority: "Resolved", updated: "22 Sep 2026", radius: 18 },
  { id: "JS-1059", disease: "Peste des Petits Ruminants", district: "Solapur", area: "Barshi Block Cluster", cases: 2, risk: "Low", priority: "Resolved", updated: "20 Sep 2026", radius: 16 },
];

export const RISK_FACTORS = [
  { label: "Previous Outbreaks", level: "High" as Risk, value: 85 },
  { label: "Animal Density", level: "High" as Risk, value: 78 },
  { label: "Recent Cases", level: "Medium" as Risk, value: 58 },
  { label: "Weather Conditions", level: "Medium" as Risk, value: 52 },
  { label: "Vaccination Coverage", level: "Low" as Risk, value: 31 },
];

export const RISK_FORECAST = [
  { day: "01 Oct", score: 72, band: "High" },
  { day: "02 Oct", score: 76, band: "High" },
  { day: "03 Oct", score: 68, band: "Medium" },
  { day: "04 Oct", score: 61, band: "Medium" },
  { day: "05 Oct", score: 58, band: "Medium" },
  { day: "06 Oct", score: 49, band: "Medium" },
  { day: "07 Oct", score: 38, band: "Low" },
];

export interface CaseRecord {
  id: string;
  animal: string;
  animalId: string;
  disease: string;
  location: string;
  district: string;
  risk: Risk;
  status: "Awaiting Lab" | "Under Review" | "Verified" | "Closed";
  updated: string;
  stage: number;
  reportedBy: string;
}

export const CASES: CaseRecord[] = [
  { id: "JS-10482", animal: "Cow", animalId: "COW-1024", disease: "Suspected Lumpy Skin Disease", location: "Chandur Bazar", district: "Amravati", risk: "High", status: "Awaiting Lab", updated: "30 Sep 2026", stage: 3, reportedBy: "Field Worker — R. Patil" },
  { id: "JS-10483", animal: "Buffalo", animalId: "BUF-2041", disease: "Foot and Mouth Disease", location: "Bhusawal", district: "Jalgaon", risk: "Medium", status: "Under Review", updated: "30 Sep 2026", stage: 2, reportedBy: "Veterinarian — Dr. S. Kale" },
  { id: "JS-10484", animal: "Goat", animalId: "GOAT-1022", disease: "Peste des Petits Ruminants", location: "Kandhar", district: "Nanded", risk: "High", status: "Verified", updated: "29 Sep 2026", stage: 5, reportedBy: "Veterinarian — Dr. A. Deshmukh" },
  { id: "JS-10485", animal: "Cow", animalId: "COW-1188", disease: "Suspected Lumpy Skin Disease", location: "Balapur", district: "Akola", risk: "High", status: "Awaiting Lab", updated: "29 Sep 2026", stage: 4, reportedBy: "Field Worker — M. Shinde" },
  { id: "JS-10486", animal: "Sheep", animalId: "SHP-3012", disease: "Sheep Pox", location: "Jintur", district: "Parbhani", risk: "Medium", status: "Under Review", updated: "28 Sep 2026", stage: 2, reportedBy: "Farmer Report" },
  { id: "JS-10487", animal: "Buffalo", animalId: "BUF-2110", disease: "Haemorrhagic Septicaemia", location: "Ausa", district: "Latur", risk: "Medium", status: "Verified", updated: "28 Sep 2026", stage: 5, reportedBy: "Veterinarian — Dr. P. Jadhav" },
  { id: "JS-10488", animal: "Cow", animalId: "COW-1301", disease: "Foot and Mouth Disease", location: "Dindori", district: "Nashik", risk: "Low", status: "Closed", updated: "26 Sep 2026", stage: 6, reportedBy: "Field Worker — K. Bhosale" },
  { id: "JS-10489", animal: "Goat", animalId: "GOAT-1140", disease: "Enterotoxaemia", location: "Barshi", district: "Solapur", risk: "Low", status: "Closed", updated: "24 Sep 2026", stage: 6, reportedBy: "Farmer Report" },
];

export const CASE_STAGES = [
  "Report Submitted",
  "Veterinary Verification",
  "Sample Collected",
  "Laboratory Testing",
  "Result",
  "Response Action",
];

export interface Sample {
  id: string;
  animalId: string;
  disease: string;
  collected: string;
  lab: string;
  collectedBy: string;
  status: "Pending" | "Testing" | "Completed" | "Positive" | "Negative";
  result: string;
}

export const SAMPLES: Sample[] = [
  { id: "JS-1021", animalId: "COW-1024", disease: "LSD", collected: "28 Sep 2026", lab: "District Lab, Amravati", collectedBy: "Dr. S. Kale", status: "Testing", result: "Awaited" },
  { id: "JS-1022", animalId: "BUF-2011", disease: "FMD", collected: "27 Sep 2026", lab: "District Lab, Jalgaon", collectedBy: "Dr. R. Pawar", status: "Completed", result: "Negative" },
  { id: "JS-1023", animalId: "GOAT-1022", disease: "PPR", collected: "27 Sep 2026", lab: "Regional Lab, Pune", collectedBy: "Dr. A. Deshmukh", status: "Positive", result: "Positive — PPR antigen detected" },
  { id: "JS-1024", animalId: "COW-1188", disease: "LSD", collected: "29 Sep 2026", lab: "District Lab, Akola", collectedBy: "Dr. N. Wagh", status: "Pending", result: "Awaited" },
  { id: "JS-1025", animalId: "SHP-3012", disease: "Sheep Pox", collected: "26 Sep 2026", lab: "Regional Lab, Nagpur", collectedBy: "Dr. V. Rane", status: "Testing", result: "Awaited" },
  { id: "JS-1026", animalId: "BUF-2110", disease: "HS", collected: "25 Sep 2026", lab: "District Lab, Latur", collectedBy: "Dr. P. Jadhav", status: "Negative", result: "Negative" },
  { id: "JS-1027", animalId: "COW-1301", disease: "FMD", collected: "24 Sep 2026", lab: "District Lab, Nashik", collectedBy: "Dr. K. More", status: "Completed", result: "Negative" },
  { id: "JS-1028", animalId: "GOAT-1140", disease: "Enterotoxaemia", collected: "23 Sep 2026", lab: "Regional Lab, Pune", collectedBy: "Dr. S. Gaikwad", status: "Positive", result: "Positive — Clostridial toxin detected" },
];

export interface DrugRecord {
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
}

export const DRUG_RECORDS: DrugRecord[] = [
  { animalId: "COW-1024", species: "Cow", medicine: "Oxytetracycline (Medicine A)", dose: "10 ml", prescribed: "28 Sep 2026", withdrawal: "5 Days", remainingDays: 5, status: "ACTIVE WITHDRAWAL", district: "Amravati", vet: "Dr. S. Kale" },
  { animalId: "BUF-2041", species: "Buffalo", medicine: "Enrofloxacin (Medicine B)", dose: "15 ml", prescribed: "29 Sep 2026", withdrawal: "3 Days", remainingDays: 3, status: "ACTIVE WITHDRAWAL", district: "Jalgaon", vet: "Dr. R. Pawar" },
  { animalId: "GOAT-1022", species: "Goat", medicine: "Sulphadimidine (Medicine C)", dose: "5 ml", prescribed: "27 Sep 2026", withdrawal: "Completed", remainingDays: 0, status: "CLEARED", district: "Nanded", vet: "Dr. A. Deshmukh" },
  { animalId: "COW-1188", species: "Cow", medicine: "Ceftiofur (Medicine D)", dose: "12 ml", prescribed: "29 Sep 2026", withdrawal: "7 Days", remainingDays: 7, status: "REVIEW REQUIRED", district: "Akola", vet: "Dr. N. Wagh" },
  { animalId: "BUF-2110", species: "Buffalo", medicine: "Oxytetracycline (Medicine A)", dose: "18 ml", prescribed: "26 Sep 2026", withdrawal: "2 Days", remainingDays: 2, status: "ACTIVE WITHDRAWAL", district: "Latur", vet: "Dr. P. Jadhav" },
  { animalId: "SHP-3012", species: "Sheep", medicine: "Ivermectin (Medicine E)", dose: "3 ml", prescribed: "25 Sep 2026", withdrawal: "Completed", remainingDays: 0, status: "CLEARED", district: "Parbhani", vet: "Dr. V. Rane" },
  { animalId: "COW-1301", species: "Cow", medicine: "Enrofloxacin (Medicine B)", dose: "14 ml", prescribed: "30 Sep 2026", withdrawal: "4 Days", remainingDays: 4, status: "ACTIVE WITHDRAWAL", district: "Nashik", vet: "Dr. K. More" },
  { animalId: "GOAT-1140", species: "Goat", medicine: "Tylosin (Medicine F)", dose: "4 ml", prescribed: "28 Sep 2026", withdrawal: "6 Days", remainingDays: 6, status: "REVIEW REQUIRED", district: "Solapur", vet: "Dr. S. Gaikwad" },
  { animalId: "BUF-2210", species: "Buffalo", medicine: "Sulphadimidine (Medicine C)", dose: "16 ml", prescribed: "24 Sep 2026", withdrawal: "Completed", remainingDays: 0, status: "CLEARED", district: "Nagpur", vet: "Dr. M. Thakre" },
];

export interface VaccinationRow {
  district: string;
  target: number;
  vaccinated: number;
  coverage: number;
  status: "Good" | "Needs Attention" | "Priority";
}

export const VACCINATION: VaccinationRow[] = [
  { district: "Pune", target: 12000, vaccinated: 10400, coverage: 87, status: "Good" },
  { district: "Kolhapur", target: 9800, vaccinated: 8900, coverage: 91, status: "Good" },
  { district: "Nashik", target: 11500, vaccinated: 9100, coverage: 79, status: "Needs Attention" },
  { district: "Nagpur", target: 10200, vaccinated: 8260, coverage: 81, status: "Good" },
  { district: "Amravati", target: 9500, vaccinated: 6935, coverage: 73, status: "Needs Attention" },
  { district: "Akola", target: 8600, vaccinated: 5934, coverage: 69, status: "Priority" },
  { district: "Yavatmal", target: 9400, vaccinated: 6392, coverage: 68, status: "Priority" },
  { district: "Jalgaon", target: 14000, vaccinated: 9240, coverage: 66, status: "Priority" },
  { district: "Latur", target: 7800, vaccinated: 5772, coverage: 74, status: "Needs Attention" },
  { district: "Solapur", target: 10500, vaccinated: 9240, coverage: 88, status: "Good" },
];

export const REPORT_TYPES = [
  "Disease Surveillance",
  "Outbreak Report",
  "Vaccination Report",
  "Drug Usage Report",
  "Withdrawal Compliance Report",
  "District Health Report",
];

export interface ReportRow {
  name: string;
  generated: string;
  type: string;
  status: "Ready" | "Processing";
}

export const RECENT_REPORTS: ReportRow[] = [
  { name: "Disease Surveillance Report", generated: "30 Sep 2026", type: "Disease", status: "Ready" },
  { name: "Vaccination Coverage", generated: "29 Sep 2026", type: "Vaccination", status: "Ready" },
  { name: "Drug Compliance Report", generated: "28 Sep 2026", type: "Compliance", status: "Ready" },
  { name: "Outbreak Intelligence Summary", generated: "27 Sep 2026", type: "Outbreak", status: "Ready" },
  { name: "District Health Report — Vidarbha", generated: "25 Sep 2026", type: "District", status: "Ready" },
];

export const DISTRICT_NAMES = DISTRICTS.map((d) => d.name).sort();
