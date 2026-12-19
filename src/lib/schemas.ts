import { z } from "zod";

export const EntityUpdateSchema = z.object({
  cin: z.string().regex(/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/, "Invalid Indian CIN format"),
  isin: z.string().regex(/^INE[A-Z0-9]{9}$/, "Invalid SEBI ISIN format (e.g. INE482A01020)"),
  legalName: z.string().min(2),
  scripCode: z.string().min(1).transform((v) => v.trim() || "NOTLISTED"),
  nseSymbol: z.string().min(1).transform((v) => v.trim().toUpperCase() || "NOTLISTED"),
  mseiSymbol: z.string().default("NOTLISTED").transform((v) => v.trim().toUpperCase() || "NOTLISTED"),
  reportingBoundary: z.enum(["Standalone", "Consolidated"]),
  isManufacturing: z.boolean(),
  isItBfsi: z.boolean(),
  csrApplicable: z.boolean(),
  pyLocked: z.boolean(),
  filingLocked: z.boolean().optional(),
  nicCodesJson: z.string().optional(),
  subsidiariesJson: z.string().optional(),
});

export const FinancialUpdateSchema = z.object({
  revenueCr: z.number().nonnegative(),
  otherIncomeCr: z.number().nonnegative().default(0),
  totalPurchasesCr: z.number().nonnegative(),
  accountsPayableCr: z.number().nonnegative(),
  netWorthCr: z.number().nonnegative(),
  paidUpCapitalCr: z.number().nonnegative(),
  esgRdPct: z.number().min(0).max(100),
  esgCapexPct: z.number().min(0).max(100),
  csrSpendCr: z.number().nonnegative(),
  exportPctOfTurnover: z.number().min(0).max(100),
  totalSalesToDealersCr: z.number().nonnegative().default(0),
  totalLoansCr: z.number().nonnegative().default(0),
  totalInvestmentsCr: z.number().nonnegative().default(0),
  rptPurchasesCr: z.number().nonnegative().default(0),
  rptSalesCr: z.number().nonnegative().default(0),
  rptLoansCr: z.number().nonnegative().default(0),
  rptInvestmentsCr: z.number().nonnegative().default(0),
});

export const OperationalOutputSchema = z.object({
  imfPppRate: z.number().positive(),
  outputMetric: z.enum(["MT", "Units", "FTE"]),
  physicalOutput: z.number().positive(),
  notes: z.string().optional(),
});

export const PayrollUpdateSchema = z
  .object({
    totalGrossWagesCr: z.number().positive(),
    femaleGrossWagesCr: z.number().nonnegative(),
    ruralWagesCr: z.number().nonnegative().default(0),
    semiUrbanWagesCr: z.number().nonnegative().default(0),
    urbanWagesCr: z.number().nonnegative().default(0),
    metroWagesCr: z.number().nonnegative().default(0),
    minWageCompliantPct: z.number().min(0).max(100),
    pfDepositedPct: z.number().min(0).max(100),
    gratuityDepositedPct: z.number().min(0).max(100),
    esiDepositedPct: z.number().min(0).max(100),
    auditedWellbeingSpendCr: z.number().nonnegative(),
  })
  .refine((d) => d.femaleGrossWagesCr <= d.totalGrossWagesCr, {
    message: "Female gross wages cannot exceed total gross wages",
    path: ["femaleGrossWagesCr"],
  });

export const EnergyLogCreateSchema = z.object({
  siteName: z.string().min(1),
  sourceType: z.string().min(1),
  isRenewable: z.boolean(),
  isElectricity: z.boolean(),
  isSelfGenerated: z.boolean().default(false),
  quantity: z.number().nonnegative(),
  unit: z.string().min(1),
  gjFactor: z.number().nonnegative(),
  emissionFactor: z.number().nonnegative(),
  efSource: z.string().min(1),
  co2CaptureTonnes: z.number().nonnegative().default(0),
  processFugitiveT: z.number().nonnegative().default(0),
  billRef: z.string().optional(),
});

export const WaterAirUpdateSchema = z.object({
  wdSurfaceKl: z.number().nonnegative(),
  wdGroundKl: z.number().nonnegative(),
  wdThirdPartyKl: z.number().nonnegative(),
  wdSeawaterKl: z.number().nonnegative(),
  wdOtherKl: z.number().nonnegative(),
  disSurfaceKl: z.number().nonnegative(),
  disGroundKl: z.number().nonnegative(),
  disSeawaterKl: z.number().nonnegative(),
  disThirdPartyKl: z.number().nonnegative(),
  disOtherKl: z.number().nonnegative(),
  zldStatus: z.string().optional(),
  noxMt: z.number().nonnegative(),
  soxMt: z.number().nonnegative(),
  pmMt: z.number().nonnegative(),
  popMt: z.number().nonnegative().default(0),
  vocMt: z.number().nonnegative().default(0),
  hapMt: z.number().nonnegative().default(0),
});

export const SafetyUpdateSchema = z.object({
  permPersonHours: z.number().nonnegative(),
  contractPersonHours: z.number().nonnegative(),
  ltiEmp: z.number().int().nonnegative(),
  ltiWorker: z.number().int().nonnegative(),
  recordableEmp: z.number().int().nonnegative(),
  recordableWorker: z.number().int().nonnegative(),
  fatalitiesEmp: z.number().int().nonnegative(),
  fatalitiesWorker: z.number().int().nonnegative(),
  highConsequenceEmp: z.number().int().nonnegative(),
  highConsequenceWorker: z.number().int().nonnegative(),
  permDisabilityEmp: z.number().int().nonnegative(),
  permDisabilityWorker: z.number().int().nonnegative(),
  plantsHsAssessedPct: z.number().min(0).max(100),
});

export const CyberUpdateSchema = z.object({
  certInIncidentsCount: z.number().int().nonnegative(),
  customerPiiBreachCount: z.number().int().nonnegative(),
  totalConsumerRequests: z.number().int().nonnegative().default(0),
  impactSummary: z.string(),
  privacyPolicyUrl: z.string(),
  productRecallCount: z.number().int().nonnegative().default(0),
  labellingTurnoverPct: z.number().min(0).max(100).default(100),
});

export const ValueChainSchema = z.object({
  partnerName: z.string().min(2),
  partnerType: z.enum(["Upstream", "Downstream"]),
  shareOfTurnoverPct: z.number().min(0.1).max(100),
  tier: z.enum(["Bronze", "Silver", "Gold"]),
  status: z.enum(["Submitted", "Proxy Fallback", "Pending"]),
  useSpendProxy: z.boolean(),
  energyGj: z.number().nonnegative().nullable().optional(),
  scope1Tco2e: z.number().nonnegative().nullable().optional(),
  scope2Tco2e: z.number().nonnegative().nullable().optional(),
  waterKl: z.number().nonnegative().nullable().optional(),
  wasteMt: z.number().nonnegative().nullable().optional(),
  msmeRegistered: z.boolean().default(false),
});

// XBRL serialization helpers
export const toXbrlInrInteger = (crores: number): string => Math.round(crores * 10_000_000).toString();
export const toXbrlDecimalPct = (pct: number): string => (pct / 100).toFixed(4);
export const toXbrlIsoDurationDays = (days: number): string => `P${Math.max(0, Math.round(days))}D`;
