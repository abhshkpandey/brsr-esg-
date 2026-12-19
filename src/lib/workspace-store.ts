import { buildCoreKpisAndAnomalies, PeriodBundle } from "./calc-engine";
import { DEFAULT_IMF_PPP_RATE, mapPinToRbiTier } from "./constants";
import { generateAndValidateXbrl } from "./xbrl-serializer";

export interface NicCodeItem {
  code: string;
  description: string;
  turnoverPct: number;
}

export interface SubsidiaryItem {
  name: string;
  type: string;
  holdingPct: number;
  includedInEsg: boolean;
}

export interface SiteItem {
  id: string;
  name: string;
  siteType: string;
  state: string;
  country: string;
  pinCode: string;
  rbiTownTier: string;
  waterStressed: boolean;
  ecoSensitive: boolean;
  zldImplemented: boolean;
  patDesignated: boolean;
}

export interface VendorItem {
  id: string;
  vendorName: string;
  category: string;
  spendCr: number;
  isMsme: boolean;
  isDomestic: boolean;
  isSustainable: boolean;
  isTradingHouse: boolean;
  isDealer: boolean;
  isRpt: boolean;
  isTopTenTrading: boolean;
  isTopTenDealer: boolean;
}

export interface EnergyLogItem {
  id: string;
  siteName: string;
  sourceType: string;
  isRenewable: boolean;
  isElectricity: boolean;
  isSelfGenerated: boolean;
  quantity: number;
  unit: string;
  gjFactor: number;
  emissionFactor: number;
  efSource: string;
  co2CaptureTonnes: number;
  processFugitiveT: number;
  billRef: string;
}

export interface WasteLogItem {
  id: string;
  streamCode: string;
  streamName: string;
  generatedMt: number;
  recycledMt: number;
  reusedMt: number;
  otherRecoveryMt: number;
  incinerationMt: number;
  landfillMt: number;
  otherDisposalMt: number;
  vendorCertificateRelied: boolean;
  eprApplicable: boolean;
  eprCompliant: boolean;
}

export interface GrievanceItem {
  id: string;
  stakeholderGroup: string;
  issueCategory: string;
  filedCount: number;
  pendingCount: number;
  upheldCount: number;
  fineInr: number;
  appealFiled: boolean;
  correctiveAction: string;
}

export interface PolicyItem {
  id: string;
  title: string;
  fileName: string;
  policyUrl: string;
  boardApprovedDate: string;
  isoCertifications: string;
  valueChainExt: boolean;
  reviewFrequency: string;
  externalEvaluation: boolean;
  directorStatement: string;
  principles: Record<string, boolean>;
}

export interface MaterialRiskItem {
  id: string;
  topic: string;
  type: "Risk" | "Opportunity";
  rationale: string;
  mitigation: string;
  financialImpact: "Positive" | "Negative";
}

export interface StakeholderItem {
  id: string;
  group: string;
  vulnerable: "Yes" | "No";
  channel: string;
  frequency: string;
}

export interface TradeAssocItem {
  id: string;
  name: string;
  reach: "National" | "State" | "International";
}

export interface GreenCreditItem {
  id: string;
  scheme: string;
  creditsGenerated: number;
  creditsProcured: number;
  note: string;
}

export interface ValueChainItem {
  id: string;
  partnerName: string;
  partnerType: "Upstream" | "Downstream";
  shareOfTurnoverPct: number;
  tier: "Bronze" | "Silver" | "Gold";
  status: "Submitted" | "Proxy Fallback" | "Pending";
  useSpendProxy: boolean;
  energyGj: number;
  scope1Tco2e: number;
  scope2Tco2e: number;
  waterKl: number;
  wasteMt: number;
  msmeRegistered: boolean;
}

export interface EvidenceItem {
  id: string;
  coreKpiKey: string;
  clusterNo: number;
  fileName: string;
  docType: string;
  fyLabel: string;
  verifiedBy: string | null;
}

export interface SignOffItem {
  coreKpiKey: string;
  status: "Draft" | "Maker Submitted" | "Checker Approved" | "Locked";
  makerRole: string;
  checkerRole: string | null;
}

export interface PeriodData {
  fyLabel: string;
  startDate: string;
  endDate: string;
  isPrior: boolean;
  isLocked: boolean;
  financials: {
    revenueCr: number;
    otherIncomeCr: number;
    totalPurchasesCr: number;
    accountsPayableCr: number;
    netWorthCr: number;
    paidUpCapitalCr: number;
    esgRdPct: number;
    esgCapexPct: number;
    csrSpendCr: number;
    exportPctOfTurnover: number;
    totalSalesToDealersCr: number;
    totalLoansCr: number;
    totalInvestmentsCr: number;
    rptPurchasesCr: number;
    rptSalesCr: number;
    rptLoansCr: number;
    rptInvestmentsCr: number;
  };
  operationalOutput: {
    imfPppRate: number;
    outputMetric: "MT" | "Units" | "FTE";
    physicalOutput: number;
    notes: string;
  };
  vendors: VendorItem[];
  workforceRows: {
    permEmpMale: number;
    permEmpFemale: number;
    otherEmpMale: number;
    otherEmpFemale: number;
    permWorkerMale: number;
    permWorkerFemale: number;
    otherWorkerMale: number;
    otherWorkerFemale: number;
    diffAbledEmpMale: number;
    diffAbledEmpFemale: number;
    diffAbledWorkerMale: number;
    diffAbledWorkerFemale: number;
    bodTotal: number;
    bodFemale: number;
    kmpTotal: number;
    kmpFemale: number;
    turnoverPermEmpPct: number;
    turnoverPermWorkerPct: number;
    turnoverPy2EmpPct: number;
    turnoverPy2WorkerPct: number;
    unionMemberPermEmpPct: number;
    unionMemberPermWorkerPct: number;
    parentalReturnRatePct: number;
    parentalRetentionRatePct: number;
  };
  payrollRows: {
    totalGrossWagesCr: number;
    femaleGrossWagesCr: number;
    ruralWagesCr: number;
    semiUrbanWagesCr: number;
    urbanWagesCr: number;
    metroWagesCr: number;
    minWageCompliantPct: number;
    pfDepositedPct: number;
    gratuityDepositedPct: number;
    esiDepositedPct: number;
    auditedWellbeingSpendCr: number;
    medianRemBodCr: number;
    medianRemKmpCr: number;
    medianRemEmpMaleCr: number;
    medianRemEmpFemaleCr: number;
  };
  energyLogs: EnergyLogItem[];
  waterAirLog: {
    wdSurfaceKl: number;
    wdGroundKl: number;
    wdThirdPartyKl: number;
    wdSeawaterKl: number;
    wdOtherKl: number;
    disSurfaceKl: number;
    disGroundKl: number;
    disSeawaterKl: number;
    disThirdPartyKl: number;
    disOtherKl: number;
    zldStatus: string;
    noxMt: number;
    soxMt: number;
    pmMt: number;
    popMt: number;
    vocMt: number;
    hapMt: number;
  };
  wasteLogs: WasteLogItem[];
  safetyLog: {
    permPersonHours: number;
    contractPersonHours: number;
    ltiEmp: number;
    ltiWorker: number;
    recordableEmp: number;
    recordableWorker: number;
    fatalitiesEmp: number;
    fatalitiesWorker: number;
    highConsequenceEmp: number;
    highConsequenceWorker: number;
    permDisabilityEmp: number;
    permDisabilityWorker: number;
    plantsHsAssessedPct: number;
  };
  trainingLog: {
    ngrbcBodPct: number;
    ngrbcKmpPct: number;
    ngrbcEmpPct: number;
    ngrbcWorkerPct: number;
    hsEmpPct: number;
    hsWorkerPct: number;
    skillEmpPct: number;
    skillWorkerPct: number;
    humanRightsEmpPct: number;
    humanRightsWorkerPct: number;
    appraisalEmpPct: number;
    appraisalWorkerPct: number;
    valueChainTrainedPct: number;
  };
  grievances: GrievanceItem[];
  cyberLog: {
    certInIncidentsCount: number;
    customerPiiBreachCount: number;
    totalConsumerRequests: number;
    impactSummary: string;
    privacyPolicyUrl: string;
    productRecallCount: number;
    labellingTurnoverPct: number;
  };
  qualitative: {
    materialRisks: MaterialRiskItem[];
    stakeholders: StakeholderItem[];
    tradeAssociations: TradeAssocItem[];
    siaApplicable: boolean;
    rrApplicable: boolean;
    eiaSummary: string;
    ghgProjectsSummary: string;
    greenCredits: GreenCreditItem[];
  };
}

export interface WorkspaceState {
  version: number;
  mode: "blank" | "demo";
  lastSavedAt: string | null;
  entity: {
    cin: string;
    isin: string;
    legalName: string;
    yearOfIncorporation: number;
    registeredAddress: string;
    corporateAddress: string;
    email: string;
    telephone: string;
    website: string;
    scripCode: string;
    nseSymbol: string;
    mseiSymbol: string;
    reportingBoundary: "Standalone" | "Consolidated";
    isManufacturing: boolean;
    isItBfsi: boolean;
    csrApplicable: boolean;
    assuranceStatus: string;
    pyLocked: boolean;
    filingLocked: boolean;
    nicCodes: NicCodeItem[];
    subsidiaries: SubsidiaryItem[];
    sites: SiteItem[];
    directorStatement: string;
    boardCommitteeName: string;
    reviewFrequency: string;
    externalEvaluation: boolean;
  };
  cyPeriod: PeriodData;
  pyPeriod: PeriodData;
  policies: PolicyItem[];
  valueChainPartners: ValueChainItem[];
  evidence: EvidenceItem[];
  signOffs: SignOffItem[];
}

export const STORAGE_KEY = "ecoveda_brsr_workspace_v2";

const DEFAULT_WASTE_STREAMS = (prefix: string): WasteLogItem[] => [
  { id: `${prefix}-A`, streamCode: "A", streamName: "Plastic waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-B`, streamCode: "B", streamName: "E-waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-C`, streamCode: "C", streamName: "Bio-medical waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-D`, streamCode: "D", streamName: "Construction & demolition", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-E`, streamCode: "E", streamName: "Battery waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-F`, streamCode: "F", streamName: "Radioactive waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-G`, streamCode: "G", streamName: "Other Hazardous waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
  { id: `${prefix}-H`, streamCode: "H", streamName: "Other Non-hazardous waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
];

const emptyPeriod = (fyLabel: string, startDate: string, endDate: string, isPrior: boolean): PeriodData => ({
  fyLabel,
  startDate,
  endDate,
  isPrior,
  isLocked: false,
  financials: {
    revenueCr: 0,
    otherIncomeCr: 0,
    totalPurchasesCr: 0,
    accountsPayableCr: 0,
    netWorthCr: 0,
    paidUpCapitalCr: 0,
    esgRdPct: 0,
    esgCapexPct: 0,
    csrSpendCr: 0,
    exportPctOfTurnover: 0,
    totalSalesToDealersCr: 0,
    totalLoansCr: 0,
    totalInvestmentsCr: 0,
    rptPurchasesCr: 0,
    rptSalesCr: 0,
    rptLoansCr: 0,
    rptInvestmentsCr: 0,
  },
  operationalOutput: {
    imfPppRate: DEFAULT_IMF_PPP_RATE,
    outputMetric: "MT",
    physicalOutput: 0,
    notes: "",
  },
  vendors: [],
  workforceRows: {
    permEmpMale: 0, permEmpFemale: 0, otherEmpMale: 0, otherEmpFemale: 0,
    permWorkerMale: 0, permWorkerFemale: 0, otherWorkerMale: 0, otherWorkerFemale: 0,
    diffAbledEmpMale: 0, diffAbledEmpFemale: 0, diffAbledWorkerMale: 0, diffAbledWorkerFemale: 0,
    bodTotal: 0, bodFemale: 0, kmpTotal: 0, kmpFemale: 0,
    turnoverPermEmpPct: 0, turnoverPermWorkerPct: 0, turnoverPy2EmpPct: 0, turnoverPy2WorkerPct: 0,
    unionMemberPermEmpPct: 0, unionMemberPermWorkerPct: 0,
    parentalReturnRatePct: 0, parentalRetentionRatePct: 0,
  },
  payrollRows: {
    totalGrossWagesCr: 0, femaleGrossWagesCr: 0,
    ruralWagesCr: 0, semiUrbanWagesCr: 0, urbanWagesCr: 0, metroWagesCr: 0,
    minWageCompliantPct: 100, pfDepositedPct: 100, gratuityDepositedPct: 100, esiDepositedPct: 100,
    auditedWellbeingSpendCr: 0,
    medianRemBodCr: 0, medianRemKmpCr: 0, medianRemEmpMaleCr: 0, medianRemEmpFemaleCr: 0,
  },
  energyLogs: [],
  waterAirLog: {
    wdSurfaceKl: 0, wdGroundKl: 0, wdThirdPartyKl: 0, wdSeawaterKl: 0, wdOtherKl: 0,
    disSurfaceKl: 0, disGroundKl: 0, disSeawaterKl: 0, disThirdPartyKl: 0, disOtherKl: 0,
    zldStatus: "",
    noxMt: 0, soxMt: 0, pmMt: 0, popMt: 0, vocMt: 0, hapMt: 0,
  },
  wasteLogs: DEFAULT_WASTE_STREAMS(isPrior ? "py-w" : "cy-w"),
  safetyLog: {
    permPersonHours: 0, contractPersonHours: 0,
    ltiEmp: 0, ltiWorker: 0, recordableEmp: 0, recordableWorker: 0,
    fatalitiesEmp: 0, fatalitiesWorker: 0,
    highConsequenceEmp: 0, highConsequenceWorker: 0,
    permDisabilityEmp: 0, permDisabilityWorker: 0,
    plantsHsAssessedPct: 0,
  },
  trainingLog: {
    ngrbcBodPct: 0, ngrbcKmpPct: 0, ngrbcEmpPct: 0, ngrbcWorkerPct: 0,
    hsEmpPct: 0, hsWorkerPct: 0, skillEmpPct: 0, skillWorkerPct: 0,
    humanRightsEmpPct: 0, humanRightsWorkerPct: 0,
    appraisalEmpPct: 0, appraisalWorkerPct: 0, valueChainTrainedPct: 0,
  },
  grievances: [],
  cyberLog: {
    certInIncidentsCount: 0,
    customerPiiBreachCount: 0,
    totalConsumerRequests: 0,
    impactSummary: "",
    privacyPolicyUrl: "",
    productRecallCount: 0,
    labellingTurnoverPct: 0,
  },
  qualitative: {
    materialRisks: [],
    stakeholders: [],
    tradeAssociations: [],
    siaApplicable: false,
    rrApplicable: false,
    eiaSummary: "",
    ghgProjectsSummary: "",
    greenCredits: [],
  },
});

export function createBlankWorkspace(): WorkspaceState {
  return {
    version: 2,
    mode: "blank",
    lastSavedAt: new Date().toISOString(),
    entity: {
      cin: "",
      isin: "",
      legalName: "",
      yearOfIncorporation: 2020,
      registeredAddress: "",
      corporateAddress: "",
      email: "",
      telephone: "",
      website: "",
      scripCode: "NOTLISTED",
      nseSymbol: "NOTLISTED",
      mseiSymbol: "NOTLISTED",
      reportingBoundary: "Standalone",
      isManufacturing: true,
      isItBfsi: false,
      csrApplicable: false,
      assuranceStatus: "Assessment (Pending)",
      pyLocked: false,
      filingLocked: false,
      nicCodes: [],
      subsidiaries: [],
      sites: [],
      directorStatement: "",
      boardCommitteeName: "",
      reviewFrequency: "Annually",
      externalEvaluation: false,
    },
    cyPeriod: emptyPeriod("FY 2025-26", "2025-04-01", "2026-03-31", false),
    pyPeriod: emptyPeriod("FY 2024-25", "2024-04-01", "2025-03-31", true),
    policies: [],
    valueChainPartners: [],
    evidence: [],
    signOffs: [],
  };
}

export function createDemoWorkspace(): WorkspaceState {
  return {
    version: 2,
    mode: "demo",
    lastSavedAt: new Date().toISOString(),
    entity: {
      cin: "L29301MH1994PLC081245",
      isin: "INE482A01020",
      legalName: "Kaveri Precision Components Ltd.",
      yearOfIncorporation: 1994,
      registeredAddress: "Plot B-14, Chakan MIDC Phase II, Pune, Maharashtra 410501",
      corporateAddress: "Tower C, Magarpatta Cybercity, Hadapsar, Pune, Maharashtra 411028",
      email: "cs@kaveriprecision.in",
      telephone: "+91-20-6642-8100",
      website: "https://www.kaveriprecision.in",
      scripCode: "539412",
      nseSymbol: "KAVERIPREC",
      mseiSymbol: "NOTLISTED",
      reportingBoundary: "Consolidated",
      isManufacturing: true,
      isItBfsi: false,
      csrApplicable: true,
      assuranceStatus: "Reasonable Assurance (BRSR Core)",
      pyLocked: true,
      filingLocked: false,
      nicCodes: [
        { code: "29301", description: "Manufacture of diverse parts and accessories for motor vehicles", turnoverPct: 78 },
        { code: "28132", description: "Manufacture of precision fluid power components & valves", turnoverPct: 22 },
      ],
      subsidiaries: [
        { name: "Kaveri Precision Forgings Pvt Ltd", type: "Wholly-owned Subsidiary", holdingPct: 100, includedInEsg: true },
        { name: "Kaveri Thermal Coating LLP", type: "Joint Venture", holdingPct: 51, includedInEsg: true },
      ],
      sites: [
        { id: "s1", name: "Chakan Plant 1 (Forging & CNC)", siteType: "Plant", state: "Maharashtra", country: "India", pinCode: "410501", rbiTownTier: "Semi-urban", waterStressed: false, ecoSensitive: true, zldImplemented: true, patDesignated: true },
        { id: "s2", name: "Hosur Plant 2 (EV Drivetrain)", siteType: "Plant", state: "Tamil Nadu", country: "India", pinCode: "635126", rbiTownTier: "Semi-urban", waterStressed: true, ecoSensitive: false, zldImplemented: true, patDesignated: false },
        { id: "s3", name: "Sanand Plant 3 (Surface Coating)", siteType: "Plant", state: "Gujarat", country: "India", pinCode: "382110", rbiTownTier: "Rural", waterStressed: false, ecoSensitive: false, zldImplemented: true, patDesignated: false },
        { id: "s4", name: "Pune Corporate HQ", siteType: "Office", state: "Maharashtra", country: "India", pinCode: "411028", rbiTownTier: "Metro", waterStressed: false, ecoSensitive: false, zldImplemented: false, patDesignated: false },
      ],
      directorStatement: "The Board Sustainability & Risk Committee oversees NGRBC compliance quarterly and approves FY 2025-26 BRSR Core targets including 40% renewable electricity by FY27 and 100% Zero Liquid Discharge across all plants.",
      boardCommitteeName: "ESG, Sustainability & Risk Management Committee",
      reviewFrequency: "Annually",
      externalEvaluation: true,
    },
    pyPeriod: {
      fyLabel: "FY 2024-25",
      startDate: "2024-04-01",
      endDate: "2025-03-31",
      isPrior: true,
      isLocked: true,
      financials: {
        revenueCr: 1680.5, otherIncomeCr: 22.4, totalPurchasesCr: 942.0, accountsPayableCr: 174.2,
        netWorthCr: 812.0, paidUpCapitalCr: 48.0, esgRdPct: 18.5, esgCapexPct: 14.2, csrSpendCr: 4.1,
        exportPctOfTurnover: 24.5, totalSalesToDealersCr: 460.0, totalLoansCr: 120.0, totalInvestmentsCr: 85.0,
        rptPurchasesCr: 68.5, rptSalesCr: 41.2, rptLoansCr: 12.0, rptInvestmentsCr: 15.0,
      },
      operationalOutput: { imfPppRate: 22.88, outputMetric: "MT", physicalOutput: 41200, notes: "Finished forged & machined components (MT)" },
      vendors: [
        { id: "pv1", vendorName: "Deccan Alloy Steels Pvt Ltd", category: "Raw Material", spendCr: 295.0, isMsme: false, isDomestic: true, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "pv2", vendorName: "Sahyadri Precision Tools", category: "Raw Material", spendCr: 128.4, isMsme: true, isDomestic: true, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "pv3", vendorName: "Kaveri Fasteners MSME Cluster", category: "Raw Material", spendCr: 112.0, isMsme: true, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "pv4", vendorName: "Bharat Metal Trading House", category: "Trading House", spendCr: 145.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: true, isDealer: false, isRpt: false, isTopTenTrading: true, isTopTenDealer: false },
        { id: "pv5", vendorName: "Western Auto Parts Dealers", category: "Dealer", spendCr: 278.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: true, isRpt: false, isTopTenTrading: false, isTopTenDealer: true },
        { id: "pv6", vendorName: "South India OEM Distributors", category: "Dealer", spendCr: 182.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: true, isRpt: false, isTopTenTrading: false, isTopTenDealer: true },
      ],
      workforceRows: {
        permEmpMale: 642, permEmpFemale: 138, otherEmpMale: 48, otherEmpFemale: 18,
        permWorkerMale: 920, permWorkerFemale: 112, otherWorkerMale: 685, otherWorkerFemale: 96,
        diffAbledEmpMale: 6, diffAbledEmpFemale: 3, diffAbledWorkerMale: 11, diffAbledWorkerFemale: 2,
        bodTotal: 9, bodFemale: 2, kmpTotal: 4, kmpFemale: 1,
        turnoverPermEmpPct: 11.4, turnoverPermWorkerPct: 8.6, turnoverPy2EmpPct: 12.1, turnoverPy2WorkerPct: 9.2,
        unionMemberPermEmpPct: 0, unionMemberPermWorkerPct: 34.2,
        parentalReturnRatePct: 96.4, parentalRetentionRatePct: 91.2,
      },
      payrollRows: {
        totalGrossWagesCr: 198.4, femaleGrossWagesCr: 28.6,
        ruralWagesCr: 34.2, semiUrbanWagesCr: 96.8, urbanWagesCr: 18.4, metroWagesCr: 49.0,
        minWageCompliantPct: 100, pfDepositedPct: 100, gratuityDepositedPct: 100, esiDepositedPct: 100,
        auditedWellbeingSpendCr: 12.1,
        medianRemBodCr: 0.42, medianRemKmpCr: 1.85, medianRemEmpMaleCr: 0.098, medianRemEmpFemaleCr: 0.092,
      },
      energyLogs: [
        { id: "pe1", siteName: "Chakan Plant 1", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 14200000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "MSEDCL-FY25" },
        { id: "pe2", siteName: "Hosur Plant 2", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 9850000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "TANGEDCO-FY25" },
        { id: "pe3", siteName: "Rooftop Solar", sourceType: "Solar", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 5100000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "SOLAR-FY25" },
        { id: "pe4", siteName: "Sanand Plant 3", sourceType: "Diesel", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 420000, unit: "L", gjFactor: 0.036, emissionFactor: 0.00268, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "IOCL-FY25" },
        { id: "pe5", siteName: "Chakan Plant 1", sourceType: "PNG", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 1850000, unit: "SCM", gjFactor: 0.0385, emissionFactor: 0.00202, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "MNGL-FY25" },
      ],
      waterAirLog: {
        wdSurfaceKl: 28500, wdGroundKl: 19200, wdThirdPartyKl: 84200, wdSeawaterKl: 0, wdOtherKl: 0,
        disSurfaceKl: 0, disGroundKl: 0, disSeawaterKl: 0, disThirdPartyKl: 18400, disOtherKl: 2100,
        zldStatus: "Implemented at 2 of 3 manufacturing plants",
        noxMt: 14.8, soxMt: 8.6, pmMt: 6.2, popMt: 0, vocMt: 1.9, hapMt: 0.14,
      },
      wasteLogs: [
        { id: "pw-A", streamCode: "A", streamName: "Plastic waste", generatedMt: 48.2, recycledMt: 41.0, reusedMt: 3.2, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 4.0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "pw-B", streamCode: "B", streamName: "E-waste", generatedMt: 3.4, recycledMt: 3.4, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "pw-C", streamCode: "C", streamName: "Bio-medical waste", generatedMt: 0.3, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0.3, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "pw-D", streamCode: "D", streamName: "Construction & demolition", generatedMt: 22.0, recycledMt: 0, reusedMt: 18.0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 4.0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "pw-E", streamCode: "E", streamName: "Battery waste", generatedMt: 4.8, recycledMt: 4.8, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "pw-F", streamCode: "F", streamName: "Radioactive waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "pw-G", streamCode: "G", streamName: "Other Hazardous waste", generatedMt: 186.5, recycledMt: 98.0, reusedMt: 0, otherRecoveryMt: 42.0, incinerationMt: 46.5, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: false, eprCompliant: true },
        { id: "pw-H", streamCode: "H", streamName: "Other Non-hazardous waste", generatedMt: 1480.0, recycledMt: 1365.0, reusedMt: 62.0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 53.0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
      ],
      safetyLog: {
        permPersonHours: 3620000, contractPersonHours: 1940000,
        ltiEmp: 1, ltiWorker: 2, recordableEmp: 2, recordableWorker: 4,
        fatalitiesEmp: 0, fatalitiesWorker: 0,
        highConsequenceEmp: 0, highConsequenceWorker: 1,
        permDisabilityEmp: 0, permDisabilityWorker: 0,
        plantsHsAssessedPct: 100,
      },
      trainingLog: {
        ngrbcBodPct: 100, ngrbcKmpPct: 100, ngrbcEmpPct: 86.4, ngrbcWorkerPct: 72.1,
        hsEmpPct: 94.0, hsWorkerPct: 96.5, skillEmpPct: 88.2, skillWorkerPct: 78.0,
        humanRightsEmpPct: 82.0, humanRightsWorkerPct: 74.5,
        appraisalEmpPct: 98.2, appraisalWorkerPct: 92.4, valueChainTrainedPct: 38.0,
      },
      grievances: [
        { id: "pg1", stakeholderGroup: "Employees", issueCategory: "POSH", filedCount: 1, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "ICC enquiry closed; mandatory refresher conducted." },
        { id: "pg2", stakeholderGroup: "Workers", issueCategory: "H&S", filedCount: 6, pendingCount: 1, upheldCount: 2, fineInr: 0, appealFiled: false, correctiveAction: "Upgraded machine guarding at Hosur Plant 2." },
        { id: "pg3", stakeholderGroup: "Customers", issueCategory: "Consumer", filedCount: 14, pendingCount: 2, upheldCount: 3, fineInr: 0, appealFiled: false, correctiveAction: "Batch replacement & tolerance audit completed." },
      ],
      cyberLog: {
        certInIncidentsCount: 0, customerPiiBreachCount: 0, totalConsumerRequests: 14,
        impactSummary: "Zero CERT-In reportable breaches in FY 2024-25.",
        privacyPolicyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy",
        productRecallCount: 0, labellingTurnoverPct: 100,
      },
      qualitative: {
        materialRisks: [], stakeholders: [], tradeAssociations: [],
        siaApplicable: false, rrApplicable: false, eiaSummary: "Valid CTO across all sites.",
        ghgProjectsSummary: "Rooftop solar commissioning Phase 1 completed.", greenCredits: [],
      },
    },
    cyPeriod: {
      fyLabel: "FY 2025-26",
      startDate: "2025-04-01",
      endDate: "2026-03-31",
      isPrior: false,
      isLocked: false,
      financials: {
        revenueCr: 1945.8, otherIncomeCr: 28.6, totalPurchasesCr: 1085.4, accountsPayableCr: 186.8,
        netWorthCr: 938.5, paidUpCapitalCr: 48.0, esgRdPct: 26.4, esgCapexPct: 21.8, csrSpendCr: 4.85,
        exportPctOfTurnover: 27.2, totalSalesToDealersCr: 530.0, totalLoansCr: 110.0, totalInvestmentsCr: 105.0,
        rptPurchasesCr: 71.2, rptSalesCr: 46.8, rptLoansCr: 10.5, rptInvestmentsCr: 18.0,
      },
      operationalOutput: { imfPppRate: 22.88, outputMetric: "MT", physicalOutput: 46850, notes: "Finished forged & machined components (MT); same IMF PPP rate" },
      vendors: [
        { id: "cv1", vendorName: "Deccan Alloy Steels Pvt Ltd", category: "Raw Material", spendCr: 328.0, isMsme: false, isDomestic: true, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "cv2", vendorName: "Sahyadri Precision Tools", category: "Raw Material", spendCr: 162.5, isMsme: true, isDomestic: true, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "cv3", vendorName: "Kaveri Fasteners MSME Cluster", category: "Raw Material", spendCr: 148.2, isMsme: true, isDomestic: true, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "cv4", vendorName: "Coimbatore CNC Jobworks", category: "Services", spendCr: 58.6, isMsme: true, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "cv5", vendorName: "Bharat Metal Trading House", category: "Trading House", spendCr: 158.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: true, isDealer: false, isRpt: false, isTopTenTrading: true, isTopTenDealer: false },
        { id: "cv6", vendorName: "Nippon Special Bearings KK", category: "Raw Material", spendCr: 141.4, isMsme: false, isDomestic: false, isSustainable: true, isTradingHouse: false, isDealer: false, isRpt: false, isTopTenTrading: false, isTopTenDealer: false },
        { id: "cv7", vendorName: "Western Auto Parts Dealers", category: "Dealer", spendCr: 318.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: true, isRpt: false, isTopTenTrading: false, isTopTenDealer: true },
        { id: "cv8", vendorName: "South India OEM Distributors", category: "Dealer", spendCr: 212.0, isMsme: false, isDomestic: true, isSustainable: false, isTradingHouse: false, isDealer: true, isRpt: false, isTopTenTrading: false, isTopTenDealer: true },
      ],
      workforceRows: {
        permEmpMale: 684, permEmpFemale: 176, otherEmpMale: 52, otherEmpFemale: 24,
        permWorkerMale: 948, permWorkerFemale: 148, otherWorkerMale: 640, otherWorkerFemale: 118,
        diffAbledEmpMale: 8, diffAbledEmpFemale: 4, diffAbledWorkerMale: 13, diffAbledWorkerFemale: 4,
        bodTotal: 9, bodFemale: 3, kmpTotal: 4, kmpFemale: 1,
        turnoverPermEmpPct: 9.8, turnoverPermWorkerPct: 7.4, turnoverPy2EmpPct: 11.4, turnoverPy2WorkerPct: 8.6,
        unionMemberPermEmpPct: 0, unionMemberPermWorkerPct: 35.8,
        parentalReturnRatePct: 98.1, parentalRetentionRatePct: 94.0,
      },
      payrollRows: {
        totalGrossWagesCr: 224.6, femaleGrossWagesCr: 39.8,
        ruralWagesCr: 41.0, semiUrbanWagesCr: 112.4, urbanWagesCr: 19.8, metroWagesCr: 51.4,
        minWageCompliantPct: 100, pfDepositedPct: 100, gratuityDepositedPct: 100, esiDepositedPct: 100,
        auditedWellbeingSpendCr: 16.4,
        medianRemBodCr: 0.45, medianRemKmpCr: 2.02, medianRemEmpMaleCr: 0.106, medianRemEmpFemaleCr: 0.103,
      },
      energyLogs: [
        { id: "ce1", siteName: "Chakan Plant 1", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 12950000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "MSEDCL-FY26" },
        { id: "ce2", siteName: "Hosur Plant 2", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 8600000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "TANGEDCO-FY26" },
        { id: "ce3", siteName: "Chakan + Hosur Solar", sourceType: "Solar", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 8450000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "SOLAR-FY26" },
        { id: "ce4", siteName: "Sanand Wind PPA", sourceType: "Wind", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 3200000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "WIND-PPA-FY26" },
        { id: "ce5", siteName: "Sanand Plant 3", sourceType: "Diesel", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 315000, unit: "L", gjFactor: 0.036, emissionFactor: 0.00268, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "IOCL-FY26" },
        { id: "ce6", siteName: "Sanand Captive DG Output", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: true, quantity: 1050000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "Guardrail Excluded", co2CaptureTonnes: 0, processFugitiveT: 0, billRef: "DG-METER-FY26" },
        { id: "ce7", siteName: "Chakan Plant 1", sourceType: "PNG", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 1980000, unit: "SCM", gjFactor: 0.0385, emissionFactor: 0.00202, efSource: "DESNZ 2026", co2CaptureTonnes: 0, processFugitiveT: 48.0, billRef: "MNGL-FY26" },
      ],
      waterAirLog: {
        wdSurfaceKl: 26100, wdGroundKl: 13800, wdThirdPartyKl: 81400, wdSeawaterKl: 0, wdOtherKl: 0,
        disSurfaceKl: 0, disGroundKl: 0, disSeawaterKl: 0, disThirdPartyKl: 15200, disOtherKl: 1800,
        zldStatus: "Implemented at 3 of 3 manufacturing plants (100% ZLD)",
        noxMt: 12.2, soxMt: 6.9, pmMt: 5.1, popMt: 0, vocMt: 1.4, hapMt: 0.11,
      },
      wasteLogs: [
        { id: "cw-A", streamCode: "A", streamName: "Plastic waste", generatedMt: 44.6, recycledMt: 40.8, reusedMt: 2.8, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 1.0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "cw-B", streamCode: "B", streamName: "E-waste", generatedMt: 3.8, recycledMt: 3.8, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "cw-C", streamCode: "C", streamName: "Bio-medical waste", generatedMt: 0.25, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0.25, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "cw-D", streamCode: "D", streamName: "Construction & demolition", generatedMt: 14.5, recycledMt: 0, reusedMt: 13.5, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 1.0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "cw-E", streamCode: "E", streamName: "Battery waste", generatedMt: 5.2, recycledMt: 5.2, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
        { id: "cw-F", streamCode: "F", streamName: "Radioactive waste", generatedMt: 0, recycledMt: 0, reusedMt: 0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
        { id: "cw-G", streamCode: "G", streamName: "Other Hazardous waste", generatedMt: 168.4, recycledMt: 112.0, reusedMt: 0, otherRecoveryMt: 34.4, incinerationMt: 22.0, landfillMt: 0, otherDisposalMt: 0, vendorCertificateRelied: true, eprApplicable: false, eprCompliant: true },
        { id: "cw-H", streamCode: "H", streamName: "Other Non-hazardous waste", generatedMt: 1590.0, recycledMt: 1495.0, reusedMt: 71.0, otherRecoveryMt: 0, incinerationMt: 0, landfillMt: 24.0, otherDisposalMt: 0, vendorCertificateRelied: false, eprApplicable: false, eprCompliant: true },
      ],
      safetyLog: {
        permPersonHours: 3910000, contractPersonHours: 1890000,
        ltiEmp: 0, ltiWorker: 1, recordableEmp: 1, recordableWorker: 2,
        fatalitiesEmp: 0, fatalitiesWorker: 0,
        highConsequenceEmp: 0, highConsequenceWorker: 0,
        permDisabilityEmp: 0, permDisabilityWorker: 0,
        plantsHsAssessedPct: 100,
      },
      trainingLog: {
        ngrbcBodPct: 100, ngrbcKmpPct: 100, ngrbcEmpPct: 94.2, ngrbcWorkerPct: 84.8,
        hsEmpPct: 97.5, hsWorkerPct: 99.1, skillEmpPct: 92.8, skillWorkerPct: 86.2,
        humanRightsEmpPct: 91.5, humanRightsWorkerPct: 83.4,
        appraisalEmpPct: 99.1, appraisalWorkerPct: 96.8, valueChainTrainedPct: 54.0,
      },
      grievances: [
        { id: "cg1", stakeholderGroup: "Employees", issueCategory: "POSH", filedCount: 1, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "ICC concluded enquiry within 30 days; counselling offered." },
        { id: "cg2", stakeholderGroup: "Workers", issueCategory: "Wages", filedCount: 2, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "Overtime reconciliation settled with contractor." },
        { id: "cg3", stakeholderGroup: "Workers", issueCategory: "H&S", filedCount: 4, pendingCount: 0, upheldCount: 1, fineInr: 0, appealFiled: false, correctiveAction: "Added automated interlocks on hydraulic presses." },
        { id: "cg4", stakeholderGroup: "Customers", issueCategory: "Consumer", filedCount: 9, pendingCount: 1, upheldCount: 1, fineInr: 0, appealFiled: false, correctiveAction: "Improved laser-etched QR traceability on EV shafts." },
        { id: "cg5", stakeholderGroup: "Anonymous", issueCategory: "Anti-Bribery", filedCount: 0, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "Zero cases reported via Whistleblower hotline." },
      ],
      cyberLog: {
        certInIncidentsCount: 1, customerPiiBreachCount: 0, totalConsumerRequests: 9,
        impactSummary: "1 non-PII phishing attempt contained within 4 hours; reported per CERT-In April 2022 directive.",
        privacyPolicyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy",
        productRecallCount: 0, labellingTurnoverPct: 100,
      },
      qualitative: {
        materialRisks: [
          { id: "mr1", topic: "Decarbonization & EV Transition", type: "Opportunity", rationale: "Rising OEM demand for low-carbon forged EV drivetrain components.", mitigation: "40% renewable PPA target by FY27 & solar expansion.", financialImpact: "Positive" },
          { id: "mr2", topic: "Water Stress at Hosur Plant", type: "Risk", rationale: "Hosur cluster falls in CGWA water-stressed zone.", mitigation: "100% ZLD + rainwater harvesting ponds (18,000 KL/yr).", financialImpact: "Negative" },
          { id: "mr3", topic: "Alloy Steel Price Volatility", type: "Risk", rationale: "Raw steel accounts for ~52% of COGS.", mitigation: "Dual-sourcing & index-linked OEM pass-through clauses.", financialImpact: "Negative" },
        ],
        stakeholders: [
          { id: "st1", group: "Employees & Workers", vulnerable: "No", channel: "Townhalls, Works Committee, LMS", frequency: "Monthly" },
          { id: "st2", group: "Local Communities", vulnerable: "Yes", channel: "CSR Village Gram Sabha", frequency: "Quarterly" },
          { id: "st3", group: "Investors & Shareholders", vulnerable: "No", channel: "AGM, Earnings Calls, NSE Filings", frequency: "Quarterly" },
          { id: "st4", group: "MSME Suppliers", vulnerable: "Yes", channel: "Vendor Portal & Annual Meet", frequency: "Bi-annual" },
        ],
        tradeAssociations: [
          { id: "ta1", name: "ACMA (Automotive Component Manufacturers Association)", reach: "National" },
          { id: "ta2", name: "CII (Confederation of Indian Industry)", reach: "National" },
          { id: "ta3", name: "MCCIA Pune", reach: "State" },
          { id: "ta4", name: "Hosur Industries Association", reach: "State" },
        ],
        siaApplicable: false,
        rrApplicable: false,
        eiaSummary: "Valid Environment Clearance & CTO maintained for Chakan, Hosur & Sanand.",
        ghgProjectsSummary: "Added 3.2M kWh Wind PPA in Sanand and expanded rooftop solar by 65% YoY.",
        greenCredits: [
          { id: "gc1", scheme: "Green Credit Programme (MoEFCC)", creditsGenerated: 1420, creditsProcured: 0, note: "Chakan watershed & afforestation belt (12 acres)" },
        ],
      },
    },
    policies: [
      { id: "pol1", title: "Code of Conduct & Anti-Bribery Policy", fileName: "KPC_Code_of_Conduct_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/code-of-conduct", boardApprovedDate: "2025-05-14", isoCertifications: "ISO 37001", valueChainExt: true, reviewFrequency: "Annually", externalEvaluation: true, directorStatement: "Board Sustainability & Risk Committee oversees NGRBC compliance.", principles: { P1: true, P2: false, P3: true, P4: true, P5: true, P6: false, P7: true, P8: false, P9: true } },
      { id: "pol2", title: "POSH & Human Rights Policy", fileName: "KPC_POSH_Human_Rights_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/posh-hr", boardApprovedDate: "2025-05-14", isoCertifications: "SA 8000 Aligned", valueChainExt: true, reviewFrequency: "Annually", externalEvaluation: true, directorStatement: "Zero tolerance for harassment.", principles: { P1: false, P2: false, P3: true, P4: false, P5: true, P6: false, P7: false, P8: true, P9: false } },
      { id: "pol3", title: "EHS, Climate & Zero-Waste Policy", fileName: "KPC_EHS_Climate_Policy_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/ehs-climate", boardApprovedDate: "2025-08-06", isoCertifications: "ISO 14001:2015, ISO 45001:2018", valueChainExt: true, reviewFrequency: "Annually", externalEvaluation: true, directorStatement: "Target 100% ZLD and Net Zero Scope 1+2 by 2040.", principles: { P1: false, P2: true, P3: true, P4: false, P5: false, P6: true, P7: false, P8: false, P9: false } },
      { id: "pol4", title: "CSR Policy (u/s 135)", fileName: "KPC_CSR_Policy_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/csr", boardApprovedDate: "2025-05-14", isoCertifications: "—", valueChainExt: false, reviewFrequency: "Annually", externalEvaluation: false, directorStatement: "Education & rural watershed focus.", principles: { P1: false, P2: false, P3: false, P4: true, P5: false, P6: false, P7: false, P8: true, P9: false } },
      { id: "pol5", title: "Whistleblower & Vigil Mechanism", fileName: "KPC_Whistleblower_Vigil_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/whistleblower", boardApprovedDate: "2025-02-11", isoCertifications: "—", valueChainExt: true, reviewFrequency: "Biennially", externalEvaluation: true, directorStatement: "Anonymous 24×7 ethics hotline.", principles: { P1: true, P2: false, P3: true, P4: true, P5: true, P6: false, P7: true, P8: false, P9: false } },
      { id: "pol6", title: "Cybersecurity & Data Privacy Policy", fileName: "KPC_Cyber_DPDP_Policy_2025.pdf", policyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy", boardApprovedDate: "2025-11-04", isoCertifications: "ISO 27001:2022", valueChainExt: false, reviewFrequency: "Annually", externalEvaluation: true, directorStatement: "Aligned to CERT-In Apr 2022 & DPDP Act.", principles: { P1: true, P2: false, P3: false, P4: false, P5: false, P6: false, P7: false, P8: false, P9: true } },
    ],
    valueChainPartners: [
      { id: "vc1", partnerName: "Deccan Alloy Steels Pvt Ltd", partnerType: "Upstream", shareOfTurnoverPct: 30.2, tier: "Gold", status: "Submitted", useSpendProxy: false, energyGj: 48200, scope1Tco2e: 3120, scope2Tco2e: 1840, waterKl: 24500, wasteMt: 180, msmeRegistered: false },
      { id: "vc2", partnerName: "Sahyadri Precision Tools", partnerType: "Upstream", shareOfTurnoverPct: 15.0, tier: "Silver", status: "Submitted", useSpendProxy: false, energyGj: 11400, scope1Tco2e: 420, scope2Tco2e: 690, waterKl: 4200, wasteMt: 38, msmeRegistered: true },
      { id: "vc3", partnerName: "Bharat Metal Trading House", partnerType: "Upstream", shareOfTurnoverPct: 14.6, tier: "Bronze", status: "Proxy Fallback", useSpendProxy: true, energyGj: 0, scope1Tco2e: 890, scope2Tco2e: 540, waterKl: 0, wasteMt: 0, msmeRegistered: false },
      { id: "vc4", partnerName: "Kaveri Fasteners MSME Cluster", partnerType: "Upstream", shareOfTurnoverPct: 13.7, tier: "Bronze", status: "Pending", useSpendProxy: true, energyGj: 0, scope1Tco2e: 0, scope2Tco2e: 0, waterKl: 0, wasteMt: 0, msmeRegistered: true },
      { id: "vc5", partnerName: "Western Auto Parts Dealers", partnerType: "Downstream", shareOfTurnoverPct: 16.3, tier: "Silver", status: "Submitted", useSpendProxy: false, energyGj: 3200, scope1Tco2e: 140, scope2Tco2e: 280, waterKl: 950, wasteMt: 12, msmeRegistered: false },
    ],
    evidence: [
      { id: "ev1", coreKpiKey: "CORE_1_GHG", clusterNo: 7, fileName: "MSEDCL_TANGEDCO_Bills_FY26.pdf", docType: "Utility Bill", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { id: "ev2", coreKpiKey: "CORE_2_WATER", clusterNo: 8, fileName: "CGWA_Flowmeter_Log_FY26.pdf", docType: "Factory Filing", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { id: "ev3", coreKpiKey: "CORE_3_ENERGY", clusterNo: 7, fileName: "Wind_Solar_PPA_Invoices_FY26.pdf", docType: "Utility Bill", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { id: "ev4", coreKpiKey: "CORE_4_WASTE", clusterNo: 9, fileName: "MPCB_Form4_Recycler_Certs_FY26.pdf", docType: "Waste Certificate", fyLabel: "FY 2025-26", verifiedBy: "Plant Ops" },
      { id: "ev5", coreKpiKey: "CORE_5_WELLBEING_SAFETY", clusterNo: 10, fileName: "DISH_Factory_Safety_Register_FY26.pdf", docType: "Factory Filing", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { id: "ev6", coreKpiKey: "CORE_6_GENDER_DIVERSITY", clusterNo: 6, fileName: "Audited_Payroll_Summary_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "HR VP" },
      { id: "ev7", coreKpiKey: "CORE_7_INCLUSIVE_DEV", clusterNo: 3, fileName: "Udyam_MSME_Vendor_Master_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "CFO" },
      { id: "ev8", coreKpiKey: "CORE_8_FAIRNESS", clusterNo: 2, fileName: "Audited_FS_Note18_Payables_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "CFO" },
      { id: "ev9", coreKpiKey: "CORE_9_OPENNESS", clusterNo: 2, fileName: "AOC2_RPT_Disclosure_FY26.pdf", docType: "Policy PDF", fyLabel: "FY 2025-26", verifiedBy: "Company Secretary" },
    ],
    signOffs: [
      { coreKpiKey: "CORE_1_GHG", status: "Checker Approved", makerRole: "EHS_PLANT_OPS", checkerRole: "COMPANY_SECRETARY" },
      { coreKpiKey: "CORE_2_WATER", status: "Checker Approved", makerRole: "EHS_PLANT_OPS", checkerRole: "COMPANY_SECRETARY" },
      { coreKpiKey: "CORE_3_ENERGY", status: "Maker Submitted", makerRole: "EHS_PLANT_OPS", checkerRole: null },
      { coreKpiKey: "CORE_4_WASTE", status: "Maker Submitted", makerRole: "EHS_PLANT_OPS", checkerRole: null },
      { coreKpiKey: "CORE_5_WELLBEING_SAFETY", status: "Checker Approved", makerRole: "EHS_PLANT_OPS", checkerRole: "HR_PAYROLL" },
      { coreKpiKey: "CORE_6_GENDER_DIVERSITY", status: "Checker Approved", makerRole: "HR_PAYROLL", checkerRole: "FINANCE_CFO" },
      { coreKpiKey: "CORE_7_INCLUSIVE_DEV", status: "Checker Approved", makerRole: "FINANCE_CFO", checkerRole: "COMPANY_SECRETARY" },
      { coreKpiKey: "CORE_8_FAIRNESS", status: "Maker Submitted", makerRole: "FINANCE_CFO", checkerRole: null },
      { coreKpiKey: "CORE_9_OPENNESS", status: "Checker Approved", makerRole: "FINANCE_CFO", checkerRole: "COMPANY_SECRETARY" },
    ],
  };
}

export function computeClusterProgress(ws: WorkspaceState): Record<number, { pct: number; status: "Done" | "Partial" | "Empty" }> {
  const cy = ws.cyPeriod;
  const e = ws.entity;
  const ratio = (checks: boolean[]): { pct: number; status: "Done" | "Partial" | "Empty" } => {
    const done = checks.filter(Boolean).length;
    const pct = Math.round((done / Math.max(1, checks.length)) * 100);
    return { pct, status: pct === 100 ? "Done" : pct > 0 ? "Partial" : "Empty" };
  };

  return {
    1: ratio([!!e.legalName, !!e.cin, !!e.isin, e.sites.length > 0, e.nicCodes.length > 0]),
    2: ratio([cy.financials.revenueCr > 0, cy.financials.totalPurchasesCr > 0, cy.financials.accountsPayableCr > 0, cy.financials.netWorthCr > 0]),
    3: ratio([cy.vendors.length > 0, cy.vendors.some((v) => v.isMsme), cy.vendors.some((v) => v.isDealer)]),
    4: ratio([cy.operationalOutput.imfPppRate > 0, cy.operationalOutput.physicalOutput > 0]),
    5: ratio([cy.workforceRows.permEmpMale + cy.workforceRows.permEmpFemale > 0, cy.workforceRows.bodTotal > 0]),
    6: ratio([cy.payrollRows.totalGrossWagesCr > 0, cy.payrollRows.auditedWellbeingSpendCr > 0]),
    7: ratio([cy.energyLogs.length > 0, cy.energyLogs.some((l) => l.quantity > 0)]),
    8: ratio([cy.waterAirLog.wdSurfaceKl + cy.waterAirLog.wdGroundKl + cy.waterAirLog.wdThirdPartyKl > 0, cy.waterAirLog.noxMt + cy.waterAirLog.soxMt + cy.waterAirLog.pmMt > 0]),
    9: ratio([cy.wasteLogs.some((w) => w.generatedMt > 0)]),
    10: ratio([cy.safetyLog.permPersonHours + cy.safetyLog.contractPersonHours > 0]),
    11: ratio([cy.trainingLog.ngrbcEmpPct > 0, cy.trainingLog.hsEmpPct > 0, cy.trainingLog.appraisalEmpPct > 0]),
    12: ratio([cy.grievances.length > 0]),
    13: ratio([!!cy.cyberLog.privacyPolicyUrl, cy.cyberLog.labellingTurnoverPct > 0]),
    14: ratio([ws.policies.length > 0, !!e.directorStatement]),
    15: ratio([cy.qualitative.materialRisks.length > 0, cy.qualitative.stakeholders.length > 0]),
  };
}

export function computeWorkspaceDerived(ws: WorkspaceState) {
  const toBundle = (p: PeriodData): PeriodBundle => ({
    fyLabel: p.fyLabel,
    startDate: p.startDate,
    endDate: p.endDate,
    isPrior: p.isPrior,
    isLocked: p.isLocked,
    financials: p.financials,
    operationalOutput: p.operationalOutput,
    vendors: p.vendors,
    workforceRows: p.workforceRows,
    payrollRows: p.payrollRows,
    energyLogs: p.energyLogs,
    waterAirLog: p.waterAirLog,
    wasteLogs: p.wasteLogs,
    safetyLog: p.safetyLog,
    trainingLog: p.trainingLog,
    grievances: p.grievances,
    cyberLog: p.cyberLog,
  });

  const computed = buildCoreKpisAndAnomalies(toBundle(ws.cyPeriod), toBundle(ws.pyPeriod));
  const xbrl = generateAndValidateXbrl(
    {
      cin: ws.entity.cin || "NOTPROVIDED",
      isin: ws.entity.isin || "NOTPROVIDED",
      legalName: ws.entity.legalName || "Unnamed Entity",
      scripCode: ws.entity.scripCode || "NOTLISTED",
      nseSymbol: ws.entity.nseSymbol || "NOTLISTED",
      mseiSymbol: ws.entity.mseiSymbol || "NOTLISTED",
      reportingBoundary: ws.entity.reportingBoundary,
    },
    computed.cy,
    computed.py,
    computed.coreKpis,
    ws.cyPeriod.startDate,
    ws.cyPeriod.endDate,
    ws.pyPeriod.startDate,
    ws.pyPeriod.endDate,
    ws.entity.isItBfsi
  );

  const hasWaterStressedSite = ws.entity.sites.some((s) => s.waterStressed);
  const hasEcoSensitiveSite = ws.entity.sites.some((s) => s.ecoSensitive);
  const hasPatSite = ws.entity.sites.some((s) => s.patDesignated);
  const rrApplicable = ws.cyPeriod.qualitative.rrApplicable;

  const conditionalSkips = [
    {
      disclosure: "P6 E-Q2 (PAT Scheme)",
      status: ws.entity.isItBfsi || !hasPatSite ? "SKIPPED" : "ACTIVE",
      reason: ws.entity.isItBfsi
        ? "IT/BFSI entity — Perform Achieve & Trade not applicable."
        : hasPatSite
          ? "Site flagged PAT Designated Consumer."
          : "No site flagged PAT Designated Consumer.",
    },
    {
      disclosure: "P6 E-Q5 (Zero Liquid Discharge)",
      status: ws.entity.isItBfsi ? "SKIPPED" : "ACTIVE",
      reason: ws.entity.isItBfsi
        ? "Pure IT/BFSI entity — no industrial effluent."
        : "Manufacturing sites active — ZLD status required.",
    },
    {
      disclosure: "P6 L-Q1 (Water-Stressed Areas)",
      status: hasWaterStressedSite ? "ACTIVE" : "SKIPPED",
      reason: hasWaterStressedSite
        ? "Site located in CGWA water-stressed area."
        : "No site located in CGWA water-stressed area.",
    },
    {
      disclosure: "P6 E-Q11 (Eco-Sensitive Zones)",
      status: hasEcoSensitiveSite ? "ACTIVE" : "SKIPPED",
      reason: hasEcoSensitiveSite
        ? "Site adjacent to eco-sensitive zone."
        : "No site near eco-sensitive zone.",
    },
    {
      disclosure: "P8 E-Q2 (Rehabilitation & Resettlement)",
      status: rrApplicable ? "ACTIVE" : "SKIPPED",
      reason: rrApplicable ? "R&R projects active." : "No R&R projects triggered during the reporting period.",
    },
    {
      disclosure: "P6 E-Q9 Stream F (Radioactive Waste)",
      status: (ws.cyPeriod.wasteLogs.find((w) => w.streamCode === "F")?.generatedMt ?? 0) > 0 ? "ACTIVE" : "SKIPPED",
      reason: "Zero radioactive waste generated.",
    },
  ];

  const progress = computeClusterProgress(ws);

  return { computed, xbrl, conditionalSkips, progress };
}

export { mapPinToRbiTier };
