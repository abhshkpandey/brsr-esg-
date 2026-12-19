export type RoleKey =
  | "COMPANY_SECRETARY"
  | "FINANCE_CFO"
  | "HR_PAYROLL"
  | "EHS_PLANT_OPS"
  | "LEGAL_IT_CISO"
  | "EXTERNAL_ASSESSOR";

export interface RoleDefinition {
  key: RoleKey;
  label: string;
  shortLabel: string;
  assignedClusters: number[];
  description: string;
  readOnly?: boolean;
}

export const ROLES: RoleDefinition[] = [
  {
    key: "COMPANY_SECRETARY",
    label: "Company Secretary",
    shortLabel: "CS / Gov",
    assignedClusters: [1, 14, 15],
    description: "Entity master, NIC scoping, Policy Vault (Sec B), and qualitative cards.",
  },
  {
    key: "FINANCE_CFO",
    label: "Finance / CFO",
    shortLabel: "Finance",
    assignedClusters: [2, 3, 4],
    description: "Audited financials, vendor/customer ledger, RPTs, and IMF PPP/output.",
  },
  {
    key: "HR_PAYROLL",
    label: "HR / Payroll",
    shortLabel: "HR",
    assignedClusters: [5, 6, 11],
    description: "Workforce roster CSV, payroll & well-being spend, training & appraisals.",
  },
  {
    key: "EHS_PLANT_OPS",
    label: "EHS / Plant Ops",
    shortLabel: "EHS",
    assignedClusters: [4, 7, 8, 9, 10],
    description: "Energy & fuel bills, water/air logs, CPCB waste & EPR, safety person-hours.",
  },
  {
    key: "LEGAL_IT_CISO",
    label: "Legal / IT / CISO",
    shortLabel: "Legal/IT",
    assignedClusters: [12, 13],
    description: "Unified grievance & legal register, CERT-In cyber & PII breach logs.",
  },
  {
    key: "EXTERNAL_ASSESSOR",
    label: "Read-Only External Assessor",
    shortLabel: "Assessor",
    assignedClusters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    description: "Read-only audit access to all 15 clusters, formulas, evidence PDFs & XBRL.",
    readOnly: true,
  },
];

export interface ClusterMeta {
  no: number;
  code: string;
  title: string;
  ownerLabel: string;
  roles: RoleKey[];
  populates: string;
  nativeUnits: string;
}

export const CLUSTERS_META: ClusterMeta[] = [
  {
    no: 1,
    code: "C01",
    title: "Entity & Site Master",
    ownerLabel: "Company Secretary",
    roles: ["COMPANY_SECRETARY"],
    populates: "Sec A Q1–Q19, Q23; gates P6 E-Q11 & L-Q1",
    nativeUnits: "CIN, ISIN, NIC, Flags",
  },
  {
    no: 2,
    code: "C02",
    title: "Audited Financials",
    ownerLabel: "Finance / CFO",
    roles: ["FINANCE_CFO"],
    populates: "Sec A Q11/Q16-17/Q24; P1 E-Q8 (DPO Core); denominators",
    nativeUnits: "INR Crores, %",
  },
  {
    no: 3,
    code: "C03",
    title: "Vendor & Customer Ledger",
    ownerLabel: "Procurement / Finance",
    roles: ["FINANCE_CFO"],
    populates: "P1 E-Q9 (Open-ness Core); P2 E-Q2b; P8 E-Q4 (MSME Core)",
    nativeUnits: "CSV / INR Crores",
  },
  {
    no: 4,
    code: "C04",
    title: "IMF PPP & Physical Output",
    ownerLabel: "System + Operations",
    roles: ["FINANCE_CFO", "EHS_PLANT_OPS"],
    populates: "All 4 PPP & 4 output intensities across P6 E-Q1/Q3/Q7/Q9",
    nativeUnits: "PPP Rate, MT / FTE",
  },
  {
    no: 5,
    code: "C05",
    title: "Workforce Roster CSV",
    ownerLabel: "HR",
    roles: ["HR_PAYROLL"],
    populates: "Sec A Q20–Q22 (3-yr turnover); P3/P5/P8 denominators",
    nativeUnits: "CSV / Headcount",
  },
  {
    no: 6,
    code: "C06",
    title: "Payroll & Well-being Ledger",
    ownerLabel: "HR / Payroll",
    roles: ["HR_PAYROLL"],
    populates: "P3 E-Q1c (Well-being Core); P5 E-Q3b; P8 E-Q5",
    nativeUnits: "INR Crores, %",
  },
  {
    no: 7,
    code: "C07",
    title: "Energy & Fuel Log",
    ownerLabel: "EHS / Plant Ops",
    roles: ["EHS_PLANT_OPS"],
    populates: "P6 E-Q1 (Energy Core), E-Q2 (PAT), E-Q7 (GHG Core)",
    nativeUnits: "kWh, L, MT, SCM",
  },
  {
    no: 8,
    code: "C08",
    title: "Water & Air Log",
    ownerLabel: "EHS / Plant Ops",
    roles: ["EHS_PLANT_OPS"],
    populates: "P6 E-Q3/Q4 (Water Core), E-Q5 (ZLD), E-Q6 (Air)",
    nativeUnits: "KL, MT",
  },
  {
    no: 9,
    code: "C09",
    title: "Waste & EPR Log",
    ownerLabel: "EHS / Plant Ops",
    roles: ["EHS_PLANT_OPS"],
    populates: "P6 E-Q9 (Waste Core), E-Q10; P2 E-Q3/Q4 (EPR)",
    nativeUnits: "MT (8 CPCB streams)",
  },
  {
    no: 10,
    code: "C10",
    title: "Safety & Person-Hours Log",
    ownerLabel: "EHS",
    roles: ["EHS_PLANT_OPS"],
    populates: "P3 E-Q10, Q11 (LTIFR Core), Q12, Q14, Q15",
    nativeUnits: "Hours, Counts",
  },
  {
    no: 11,
    code: "C11",
    title: "Training & Appraisal Log",
    ownerLabel: "HR / L&D",
    roles: ["HR_PAYROLL"],
    populates: "P1 E-Q1; P3 E-Q8/Q9; P5 E-Q1; P1 L-Q1",
    nativeUnits: "% Coverage",
  },
  {
    no: 12,
    code: "C12",
    title: "Unified Grievance & Legal Register",
    ownerLabel: "Legal / HR / CS",
    roles: ["LEGAL_IT_CISO"],
    populates: "Sec A Q25; P1/P3/P5 (POSH Core)/P6/P7/P9",
    nativeUnits: "Counts, INR Fine",
  },
  {
    no: 13,
    code: "C13",
    title: "Cyber & Data Breach Log",
    ownerLabel: "IT / CISO",
    roles: ["LEGAL_IT_CISO"],
    populates: "P9 E-Q1/Q2/Q4/Q5, E-Q7 (Customer PII Core)",
    nativeUnits: "CERT-In Counts, %",
  },
  {
    no: 14,
    code: "C14",
    title: "Policy & Governance Vault",
    ownerLabel: "Company Secretary",
    roles: ["COMPANY_SECRETARY"],
    populates: "Sec B Q1–Q12 (108 matrix cells); policy URLs",
    nativeUnits: "PDF Vault + Matrix",
  },
  {
    no: 15,
    code: "C15",
    title: "Qualitative & Stakeholder Cards",
    ownerLabel: "Sustainability Lead",
    roles: ["COMPANY_SECRETARY"],
    populates: "Sec A Q26; P4 E-Q1–2; P6 E-Q8/L-Q8; P7/P8",
    nativeUnits: "Structured Cards",
  },
];

// Official Regulatory Constants
export const CEA_GRID_FACTOR_TCO2_PER_MWH = 0.675; // CEA CO2 Baseline Database FY 2025-26
export const CEA_GRID_FACTOR_TCO2_PER_KWH = 0.000675;
export const MWH_TO_GJ = 3.6;
export const DEFAULT_IMF_PPP_RATE = 22.88; // Latest IMF PPP INR / Intl$ applied identically to CY & PY
export const XBRL_TAXONOMY_VERSION = "in-capmkt 2026-02-28";

// Section C Indicator Counts (SEBI Annexure II + Mar 2025 P6 L-Q8 Green Credits)
export const PRINCIPLE_INDICATOR_COUNTS = [
  { code: "P1", name: "Ethics & Gov", essential: 9, leadership: 2, coreLabel: "Core #8, #9" },
  { code: "P2", name: "Safe Products", essential: 4, leadership: 5, coreLabel: "" },
  { code: "P3", name: "Well-being", essential: 15, leadership: 6, coreLabel: "Core #5" },
  { code: "P4", name: "Stakeholders", essential: 2, leadership: 3, coreLabel: "" },
  { code: "P5", name: "Human Rights", essential: 11, leadership: 5, coreLabel: "Core #6" },
  { code: "P6", name: "Environment", essential: 13, leadership: 8, coreLabel: "Core #1–4" },
  { code: "P7", name: "Public Policy", essential: 2, leadership: 1, coreLabel: "" },
  { code: "P8", name: "Inclusive Growth", essential: 5, leadership: 6, coreLabel: "Core #7" },
  { code: "P9", name: "Consumers", essential: 7, leadership: 4, coreLabel: "Core #8" },
];

// Emission factor lookup table (DESNZ 2026 / US EPA / CEA FY 2025-26 — NO IPCC EFDB bundled)
export const EMISSION_FACTORS: Record<
  string,
  { unit: string; gjFactor: number; efPerUnit: number; isRenewable: boolean; isElectricity: boolean; source: string }
> = {
  "Grid Electricity": {
    unit: "kWh",
    gjFactor: 0.0036,
    efPerUnit: CEA_GRID_FACTOR_TCO2_PER_KWH,
    isRenewable: false,
    isElectricity: true,
    source: "CEA FY 2025-26 (0.675 tCO2/MWh)",
  },
  Solar: {
    unit: "kWh",
    gjFactor: 0.0036,
    efPerUnit: 0,
    isRenewable: true,
    isElectricity: true,
    source: "Zero-emission renewable (DESNZ 2026)",
  },
  Wind: {
    unit: "kWh",
    gjFactor: 0.0036,
    efPerUnit: 0,
    isRenewable: true,
    isElectricity: true,
    source: "Zero-emission renewable (DESNZ 2026)",
  },
  REC: {
    unit: "kWh",
    gjFactor: 0.0036,
    efPerUnit: 0,
    isRenewable: true,
    isElectricity: true,
    source: "Market-based REC instrument",
  },
  Diesel: {
    unit: "L",
    gjFactor: 0.036,
    efPerUnit: 0.00268,
    isRenewable: false,
    isElectricity: false,
    source: "DESNZ 2026 (2.68 kgCO2e/L)",
  },
  Coal: {
    unit: "MT",
    gjFactor: 20.5,
    efPerUnit: 1.98,
    isRenewable: false,
    isElectricity: false,
    source: "US EPA / DESNZ 2026 (Industrial Bituminous)",
  },
  PNG: {
    unit: "SCM",
    gjFactor: 0.0385,
    efPerUnit: 0.00202,
    isRenewable: false,
    isElectricity: false,
    source: "DESNZ 2026 (2.02 kgCO2e/SCM)",
  },
  LPG: {
    unit: "MT",
    gjFactor: 47.3,
    efPerUnit: 2.94,
    isRenewable: false,
    isElectricity: false,
    source: "DESNZ 2026 (2.94 tCO2e/MT)",
  },
  Biomass: {
    unit: "MT",
    gjFactor: 15.0,
    efPerUnit: 0.06, // Biogenic CO2 memo excluded; CH4+N2O only
    isRenewable: true,
    isElectricity: false,
    source: "US EPA Biogenic Fuel (non-CO2)",
  },
};

// Lightweight Indian PIN prefix -> RBI Town Tier mapper
export function mapPinToRbiTier(pinCode: string): "Rural" | "Semi-urban" | "Urban" | "Metro" {
  const clean = pinCode.trim();
  const metroPrefixes = ["110", "400", "560", "600", "500", "700", "411", "380"];
  if (metroPrefixes.some((p) => clean.startsWith(p))) return "Metro";
  if (clean.startsWith("635") || clean.startsWith("396") || clean.startsWith("410")) return "Semi-urban";
  if (clean.startsWith("414") || clean.startsWith("413") || clean.startsWith("363")) return "Rural";
  return "Urban";
}
