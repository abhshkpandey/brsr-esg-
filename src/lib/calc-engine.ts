import { CEA_GRID_FACTOR_TCO2_PER_MWH, MWH_TO_GJ } from "./constants";

export interface PeriodBundle {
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
  } | null;
  operationalOutput: {
    imfPppRate: number;
    outputMetric: string;
    physicalOutput: number;
  } | null;
  vendors: Array<{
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
  }>;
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
    unionMemberPermEmpPct: number;
    unionMemberPermWorkerPct: number;
    parentalReturnRatePct: number;
    parentalRetentionRatePct: number;
  } | null;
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
  } | null;
  energyLogs: Array<{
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
  }>;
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
  } | null;
  wasteLogs: Array<{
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
  }>;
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
  } | null;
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
  } | null;
  grievances: Array<{
    stakeholderGroup: string;
    issueCategory: string;
    filedCount: number;
    pendingCount: number;
    upheldCount: number;
    fineInr: number;
    appealFiled: boolean;
    correctiveAction: string;
  }>;
  cyberLog: {
    certInIncidentsCount: number;
    customerPiiBreachCount: number;
    totalConsumerRequests: number;
    impactSummary: string;
    privacyPolicyUrl: string;
    productRecallCount: number;
    labellingTurnoverPct: number;
  } | null;
}

export interface AnomalyFlag {
  id: string;
  severity: "critical" | "warning" | "info";
  coreKpi: string;
  clusterNo: number;
  title: string;
  detail: string;
}

export interface CoreKpiResult {
  key: string;
  no: number;
  attribute: string;
  principle: string;
  brsrRef: string;
  sourceClusters: number[];
  primaryLabel: string;
  cyValue: number;
  pyValue: number;
  unit: string;
  yoyPct: number | null;
  formula: string;
  factorNote: string;
  xbrlTag: string;
  subMetrics: Array<{ label: string; cy: string; py: string }>;
  inputsBreakdown: Array<{ label: string; value: string; source: string }>;
}

export interface PeriodComputedMetrics {
  fyLabel: string;
  revenueCr: number;
  pppRevenueMnIntl: number;
  imfPppRate: number;
  physicalOutput: number;
  outputMetric: string;
  // Energy
  totalEnergyGj: number;
  renewableEnergyGj: number;
  nonRenewableEnergyGj: number;
  renewablePct: number;
  energyIntensityPpp: number;
  energyIntensityOutput: number;
  excludedCaptiveKwh: number;
  hasCaptiveGuardrail: boolean;
  // GHG
  scope1Tco2e: number;
  scope2Tco2e: number;
  totalGhgTco2e: number;
  ghgIntensityPpp: number;
  ghgIntensityOutput: number;
  // Water
  waterWithdrawalKl: number;
  waterDischargeKl: number;
  waterConsumptionKl: number;
  waterIntensityPpp: number;
  waterIntensityOutput: number;
  // Waste
  totalWasteMt: number;
  recycledReusedMt: number;
  wasteRecoveryPct: number;
  wasteIntensityPpp: number;
  wasteIntensityOutput: number;
  vendorCertReliedAny: boolean;
  // Wellbeing & Safety
  totalPersonHours: number;
  totalLti: number;
  ltifr: number;
  trir: number;
  fatalitiesTotal: number;
  permDisabilitiesTotal: number;
  wellbeingSpendPct: number;
  // Gender Diversity
  totalWorkforce: number;
  femaleWorkforce: number;
  femaleWorkforcePct: number;
  femaleWagePct: number;
  poshReported: number;
  poshUpheld: number;
  poshPctOfFemale: number;
  // Inclusive Dev
  msmeSpendCr: number;
  msmePct: number;
  domesticPct: number;
  sustainableSourcingPct: number;
  smallerTownWagePct: number;
  ruralPct: number;
  semiUrbanPct: number;
  urbanPct: number;
  metroPct: number;
  // Fairness: DPO & Cyber
  dpoDays: number;
  customerPiiBreachPct: number;
  certInCount: number;
  // Open-ness
  tradingHousePct: number;
  tradingHouseCount: number;
  topTenTradingSharePct: number;
  dealerPct: number;
  dealerCount: number;
  topTenDealerSharePct: number;
  rptPurchasePct: number;
  rptSalesPct: number;
  rptLoansPct: number;
  rptInvestmentsPct: number;
}

const safeDiv = (num: number, den: number): number => (den > 0 ? num / den : 0);

const yoy = (cy: number, py: number): number | null => {
  if (py === 0) return cy === 0 ? 0 : null;
  return ((cy - py) / Math.abs(py)) * 100;
};

export function computeSinglePeriod(p: PeriodBundle, sharedImfPppRate: number): PeriodComputedMetrics {
  const fin = p.financials;
  const ops = p.operationalOutput;
  const revenueCr = fin?.revenueCr ?? 0;
  const totalPurchasesCr = fin?.totalPurchasesCr ?? 0;
  const accountsPayableCr = fin?.accountsPayableCr ?? 0;

  // CRITICAL ISF Rule: Always apply the EXACT same latest IMF PPP rate to CY and PY
  const imfPppRate = sharedImfPppRate > 0 ? sharedImfPppRate : ops?.imfPppRate ?? 22.88;
  // Revenue in INR / IMF PPP => Intl$ (we display Revenue in INR Cr -> 1 Cr = 10,000,000 INR -> in Million Intl$ = (Cr * 10) / PPP)
  const pppRevenueCrIntl = safeDiv(revenueCr, imfPppRate); // INR Cr eq in PPP Cr
  const pppRevenueMnIntl = pppRevenueCrIntl * 10; // Million Intl$
  const physicalOutput = ops?.physicalOutput ?? 0;
  const outputMetric = ops?.outputMetric ?? "MT";

  // 1 & 3. Energy & GHG (Clusters 07) with captive power double-counting guardrail
  let totalEnergyGj = 0;
  let renewableEnergyGj = 0;
  let excludedCaptiveKwh = 0;
  let scope1Tco2e = 0;
  let scope2Tco2e = 0;

  const hasCaptiveFuel = p.energyLogs.some((l) => !l.isElectricity && !l.isRenewable && l.quantity > 0);
  for (const log of p.energyLogs) {
    if (log.isElectricity && log.isSelfGenerated && hasCaptiveFuel) {
      // Guardrail: exclude captive power kWh output when fuel input is already logged
      excludedCaptiveKwh += log.quantity;
      continue;
    }
    const gj = log.quantity * log.gjFactor;
    totalEnergyGj += gj;
    if (log.isRenewable) renewableEnergyGj += gj;

    if (log.isElectricity) {
      // Scope 2: Grid MWh * 0.675 (CEA FY 2025-26)
      const ef = log.isRenewable ? 0 : (log.quantity / 1000) * CEA_GRID_FACTOR_TCO2_PER_MWH;
      scope2Tco2e += ef;
    } else {
      // Scope 1 = (Fuel * EF) - Capture + Process/Fugitive
      const direct = log.quantity * log.emissionFactor - log.co2CaptureTonnes + log.processFugitiveT;
      scope1Tco2e += Math.max(0, direct);
    }
  }
  const nonRenewableEnergyGj = Math.max(0, totalEnergyGj - renewableEnergyGj);
  const renewablePct = safeDiv(renewableEnergyGj, totalEnergyGj) * 100;
  const totalGhgTco2e = scope1Tco2e + scope2Tco2e;

  // 2. Water (Cluster 08)
  const w = p.waterAirLog;
  const waterWithdrawalKl =
    (w?.wdSurfaceKl ?? 0) +
    (w?.wdGroundKl ?? 0) +
    (w?.wdThirdPartyKl ?? 0) +
    (w?.wdSeawaterKl ?? 0) +
    (w?.wdOtherKl ?? 0);
  const waterDischargeKl =
    (w?.disSurfaceKl ?? 0) +
    (w?.disGroundKl ?? 0) +
    (w?.disSeawaterKl ?? 0) +
    (w?.disThirdPartyKl ?? 0) +
    (w?.disOtherKl ?? 0);
  const waterConsumptionKl = Math.max(0, waterWithdrawalKl - waterDischargeKl);

  // 4. Waste (Cluster 09)
  const totalWasteMt = p.wasteLogs.reduce((s, x) => s + x.generatedMt, 0);
  const recycledReusedMt = p.wasteLogs.reduce((s, x) => s + x.recycledMt + x.reusedMt, 0);
  const wasteRecoveryPct = safeDiv(recycledReusedMt, totalWasteMt) * 100;
  const vendorCertReliedAny = p.wasteLogs.some((x) => x.vendorCertificateRelied);

  // 5. Wellbeing & Safety (Clusters 06 & 10)
  const sf = p.safetyLog;
  const totalPersonHours = (sf?.permPersonHours ?? 0) + (sf?.contractPersonHours ?? 0);
  const totalLti = (sf?.ltiEmp ?? 0) + (sf?.ltiWorker ?? 0);
  const totalRecordable = (sf?.recordableEmp ?? 0) + (sf?.recordableWorker ?? 0);
  const fatalitiesTotal = (sf?.fatalitiesEmp ?? 0) + (sf?.fatalitiesWorker ?? 0);
  const permDisabilitiesTotal = (sf?.permDisabilityEmp ?? 0) + (sf?.permDisabilityWorker ?? 0);
  const ltifr = safeDiv(totalLti * 1_000_000, totalPersonHours);
  const trir = safeDiv(totalRecordable * 1_000_000, totalPersonHours);
  const pr = p.payrollRows;
  const wellbeingSpendPct = safeDiv(pr?.auditedWellbeingSpendCr ?? 0, revenueCr) * 100;

  // 6. Gender Diversity & POSH (Clusters 05, 06, 12)
  const wf = p.workforceRows;
  const totalWorkforce =
    (wf?.permEmpMale ?? 0) +
    (wf?.permEmpFemale ?? 0) +
    (wf?.otherEmpMale ?? 0) +
    (wf?.otherEmpFemale ?? 0) +
    (wf?.permWorkerMale ?? 0) +
    (wf?.permWorkerFemale ?? 0) +
    (wf?.otherWorkerMale ?? 0) +
    (wf?.otherWorkerFemale ?? 0);
  const femaleWorkforce =
    (wf?.permEmpFemale ?? 0) + (wf?.otherEmpFemale ?? 0) + (wf?.permWorkerFemale ?? 0) + (wf?.otherWorkerFemale ?? 0);
  const femaleWorkforcePct = safeDiv(femaleWorkforce, totalWorkforce) * 100;
  const femaleWagePct = safeDiv(pr?.femaleGrossWagesCr ?? 0, pr?.totalGrossWagesCr ?? 0) * 100;
  const poshRows = p.grievances.filter((g) => g.issueCategory === "POSH");
  const poshReported = poshRows.reduce((s, r) => s + r.filedCount, 0);
  const poshUpheld = poshRows.reduce((s, r) => s + r.upheldCount, 0);
  const poshPctOfFemale = safeDiv(poshReported, femaleWorkforce) * 100;

  // 7. Inclusive Development (Clusters 03, 06)
  const vendorPurchases = p.vendors.filter((v) => !v.isDealer);
  const vendorSpendTotal = vendorPurchases.reduce((s, v) => s + v.spendCr, 0) || totalPurchasesCr;
  const msmeSpendCr = vendorPurchases.filter((v) => v.isMsme).reduce((s, v) => s + v.spendCr, 0);
  const domesticSpendCr = vendorPurchases.filter((v) => v.isDomestic).reduce((s, v) => s + v.spendCr, 0);
  const sustainableSpendCr = vendorPurchases.filter((v) => v.isSustainable).reduce((s, v) => s + v.spendCr, 0);
  const msmePct = safeDiv(msmeSpendCr, totalPurchasesCr || vendorSpendTotal) * 100;
  const domesticPct = safeDiv(domesticSpendCr, totalPurchasesCr || vendorSpendTotal) * 100;
  const sustainableSourcingPct = safeDiv(sustainableSpendCr, totalPurchasesCr || vendorSpendTotal) * 100;

  const wageSum =
    (pr?.ruralWagesCr ?? 0) + (pr?.semiUrbanWagesCr ?? 0) + (pr?.urbanWagesCr ?? 0) + (pr?.metroWagesCr ?? 0) ||
    (pr?.totalGrossWagesCr ?? 0);
  const ruralPct = safeDiv(pr?.ruralWagesCr ?? 0, wageSum) * 100;
  const semiUrbanPct = safeDiv(pr?.semiUrbanWagesCr ?? 0, wageSum) * 100;
  const urbanPct = safeDiv(pr?.urbanWagesCr ?? 0, wageSum) * 100;
  const metroPct = safeDiv(pr?.metroWagesCr ?? 0, wageSum) * 100;
  const smallerTownWagePct = ruralPct + semiUrbanPct + urbanPct;

  // 8. Fairness: DPO & Cyber (Clusters 02, 13)
  const dpoDays = safeDiv(accountsPayableCr * 365, totalPurchasesCr);
  const cyb = p.cyberLog;
  const certInCount = cyb?.certInIncidentsCount ?? 0;
  const customerPiiBreachPct =
    certInCount > 0 ? safeDiv(cyb?.customerPiiBreachCount ?? 0, certInCount) * 100 : 0;

  // 9. Open-ness of Business (Clusters 02, 03)
  const tradingHouses = p.vendors.filter((v) => v.isTradingHouse);
  const tradingSpend = tradingHouses.reduce((s, v) => s + v.spendCr, 0);
  const topTenTradingSpend = tradingHouses.filter((v) => v.isTopTenTrading).reduce((s, v) => s + v.spendCr, 0);
  const dealers = p.vendors.filter((v) => v.isDealer);
  const dealerSales = dealers.reduce((s, v) => s + v.spendCr, 0);
  const topTenDealerSales = dealers.filter((v) => v.isTopTenDealer).reduce((s, v) => s + v.spendCr, 0);

  return {
    fyLabel: p.fyLabel,
    revenueCr,
    pppRevenueMnIntl,
    imfPppRate,
    physicalOutput,
    outputMetric,
    totalEnergyGj,
    renewableEnergyGj,
    nonRenewableEnergyGj,
    renewablePct,
    energyIntensityPpp: safeDiv(totalEnergyGj, pppRevenueCrIntl),
    energyIntensityOutput: safeDiv(totalEnergyGj, physicalOutput),
    excludedCaptiveKwh,
    hasCaptiveGuardrail: excludedCaptiveKwh > 0,
    scope1Tco2e,
    scope2Tco2e,
    totalGhgTco2e,
    ghgIntensityPpp: safeDiv(totalGhgTco2e, pppRevenueCrIntl),
    ghgIntensityOutput: safeDiv(totalGhgTco2e, physicalOutput),
    waterWithdrawalKl,
    waterDischargeKl,
    waterConsumptionKl,
    waterIntensityPpp: safeDiv(waterConsumptionKl, pppRevenueCrIntl),
    waterIntensityOutput: safeDiv(waterConsumptionKl, physicalOutput),
    totalWasteMt,
    recycledReusedMt,
    wasteRecoveryPct,
    wasteIntensityPpp: safeDiv(totalWasteMt, pppRevenueCrIntl),
    wasteIntensityOutput: safeDiv(totalWasteMt, physicalOutput),
    vendorCertReliedAny,
    totalPersonHours,
    totalLti,
    ltifr,
    trir,
    fatalitiesTotal,
    permDisabilitiesTotal,
    wellbeingSpendPct,
    totalWorkforce,
    femaleWorkforce,
    femaleWorkforcePct,
    femaleWagePct,
    poshReported,
    poshUpheld,
    poshPctOfFemale,
    msmeSpendCr,
    msmePct,
    domesticPct,
    sustainableSourcingPct,
    smallerTownWagePct,
    ruralPct,
    semiUrbanPct,
    urbanPct,
    metroPct,
    dpoDays,
    customerPiiBreachPct,
    certInCount,
    tradingHousePct: safeDiv(tradingSpend, totalPurchasesCr) * 100,
    tradingHouseCount: tradingHouses.length,
    topTenTradingSharePct: safeDiv(topTenTradingSpend, tradingSpend) * 100,
    dealerPct: safeDiv(dealerSales, revenueCr) * 100,
    dealerCount: dealers.length,
    topTenDealerSharePct: safeDiv(topTenDealerSales, dealerSales) * 100,
    rptPurchasePct: safeDiv(fin?.rptPurchasesCr ?? 0, totalPurchasesCr) * 100,
    rptSalesPct: safeDiv(fin?.rptSalesCr ?? 0, revenueCr) * 100,
    rptLoansPct: safeDiv(fin?.rptLoansCr ?? 0, fin?.totalLoansCr ?? 0) * 100,
    rptInvestmentsPct: safeDiv(fin?.rptInvestmentsCr ?? 0, fin?.totalInvestmentsCr ?? 0) * 100,
  };
}

export function buildCoreKpisAndAnomalies(cyPeriod: PeriodBundle, pyPeriod: PeriodBundle | null) {
  const sharedPpp = cyPeriod.operationalOutput?.imfPppRate ?? pyPeriod?.operationalOutput?.imfPppRate ?? 22.88;
  const cy = computeSinglePeriod(cyPeriod, sharedPpp);
  const py = pyPeriod ? computeSinglePeriod(pyPeriod, sharedPpp) : null;

  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

  const coreKpis: CoreKpiResult[] = [
    {
      key: "CORE_1_GHG",
      no: 1,
      attribute: "GHG Footprint (Scope 1 & 2)",
      principle: "P6",
      brsrRef: "P6 E-Q7",
      sourceClusters: [2, 4, 7],
      primaryLabel: "Total Scope 1 + Scope 2",
      cyValue: cy.totalGhgTco2e,
      pyValue: py?.totalGhgTco2e ?? 0,
      unit: "tCO₂e",
      yoyPct: py ? yoy(cy.totalGhgTco2e, py.totalGhgTco2e) : null,
      formula: "Scope 1 = (Fuel × EF) − Capture + Process/Fugitive; Scope 2 = Grid MWh × 0.675",
      factorNote: `CEA FY 2025–26 (0.675 tCO₂/MWh), DESNZ 2026 / US EPA fuels, Shared IMF PPP = ${sharedPpp}`,
      xbrlTag: "in-capmkt:TotalScope1AndScope2Emissions",
      subMetrics: [
        { label: "Scope 1 (Direct)", cy: `${fmt(cy.scope1Tco2e)} tCO₂e`, py: py ? `${fmt(py.scope1Tco2e)} tCO₂e` : "—" },
        { label: "Scope 2 (Grid CEA)", cy: `${fmt(cy.scope2Tco2e)} tCO₂e`, py: py ? `${fmt(py.scope2Tco2e)} tCO₂e` : "—" },
        { label: "PPP Intensity", cy: `${fmt(cy.ghgIntensityPpp)} tCO₂e/Cr PPP`, py: py ? `${fmt(py.ghgIntensityPpp)} tCO₂e/Cr PPP` : "—" },
        { label: `Output Intensity (${cy.outputMetric})`, cy: `${fmt(cy.ghgIntensityOutput, 3)} tCO₂e/${cy.outputMetric}`, py: py ? `${fmt(py.ghgIntensityOutput, 3)} tCO₂e/${py.outputMetric}` : "—" },
      ],
      inputsBreakdown: [
        { label: "Revenue from Operations", value: `₹${fmt(cy.revenueCr)} Cr`, source: "C02 Audited Financials" },
        { label: "Shared IMF PPP Rate (CY & PY)", value: `${sharedPpp} INR/Intl$`, source: "C04 System + Ops" },
        { label: `Physical Output`, value: `${fmt(cy.physicalOutput, 0)} ${cy.outputMetric}`, source: "C04 System + Ops" },
        { label: "CEA Grid Factor", value: `${CEA_GRID_FACTOR_TCO2_PER_MWH} tCO₂/MWh`, source: "C07 Energy & Fuel Log" },
      ],
    },
    {
      key: "CORE_2_WATER",
      no: 2,
      attribute: "Water Footprint",
      principle: "P6",
      brsrRef: "P6 E-Q3, Q4",
      sourceClusters: [2, 4, 8],
      primaryLabel: "Total Water Consumption",
      cyValue: cy.waterConsumptionKl,
      pyValue: py?.waterConsumptionKl ?? 0,
      unit: "KL",
      yoyPct: py ? yoy(cy.waterConsumptionKl, py.waterConsumptionKl) : null,
      formula: "Consumption = Total Withdrawal (5 sources) − Total Discharge (5 destinations)",
      factorNote: `Shared IMF PPP = ${sharedPpp}; Discharge split across Untreated / Primary / Secondary / Tertiary`,
      xbrlTag: "in-capmkt:TotalVolumeOfWaterConsumption",
      subMetrics: [
        { label: "Total Withdrawal", cy: `${fmt(cy.waterWithdrawalKl, 0)} KL`, py: py ? `${fmt(py.waterWithdrawalKl, 0)} KL` : "—" },
        { label: "Total Discharge", cy: `${fmt(cy.waterDischargeKl, 0)} KL`, py: py ? `${fmt(py.waterDischargeKl, 0)} KL` : "—" },
        { label: "PPP Intensity", cy: `${fmt(cy.waterIntensityPpp)} KL/Cr PPP`, py: py ? `${fmt(py.waterIntensityPpp)} KL/Cr PPP` : "—" },
        { label: `Output Intensity`, cy: `${fmt(cy.waterIntensityOutput, 2)} KL/${cy.outputMetric}`, py: py ? `${fmt(py.waterIntensityOutput, 2)} KL/${py.outputMetric}` : "—" },
      ],
      inputsBreakdown: [
        { label: "Total Withdrawal (5 sources)", value: `${fmt(cy.waterWithdrawalKl, 0)} KL`, source: "C08 Water & Air Log" },
        { label: "Total Discharge (5 dest.)", value: `${fmt(cy.waterDischargeKl, 0)} KL`, source: "C08 Water & Air Log" },
        { label: "ZLD Status", value: cyPeriod.waterAirLog?.zldStatus ?? "N.A.", source: "C08 Water & Air Log" },
      ],
    },
    {
      key: "CORE_3_ENERGY",
      no: 3,
      attribute: "Energy Footprint",
      principle: "P6",
      brsrRef: "P6 E-Q1",
      sourceClusters: [2, 4, 7],
      primaryLabel: "Total Energy Consumed",
      cyValue: cy.totalEnergyGj,
      pyValue: py?.totalEnergyGj ?? 0,
      unit: "GJ",
      yoyPct: py ? yoy(cy.totalEnergyGj, py.totalEnergyGj) : null,
      formula: "% Renewable = (Renewable GJ / Total GJ) × 100  |  1 MWh = 3.6 GJ",
      factorNote: cy.hasCaptiveGuardrail
        ? `Guardrail active: excluded ${fmt(cy.excludedCaptiveKwh, 0)} captive kWh to prevent double-counting`
        : `1 MWh = ${MWH_TO_GJ} GJ; DESNZ 2026 fuel NCV factors`,
      xbrlTag: "in-capmkt:TotalEnergyConsumed",
      subMetrics: [
        { label: "% Renewable Share", cy: `${fmt(cy.renewablePct)}%`, py: py ? `${fmt(py.renewablePct)}%` : "—" },
        { label: "Renewable Energy", cy: `${fmt(cy.renewableEnergyGj)} GJ`, py: py ? `${fmt(py.renewableEnergyGj)} GJ` : "—" },
        { label: "PPP Intensity", cy: `${fmt(cy.energyIntensityPpp)} GJ/Cr PPP`, py: py ? `${fmt(py.energyIntensityPpp)} GJ/Cr PPP` : "—" },
        { label: "Output Intensity", cy: `${fmt(cy.energyIntensityOutput, 2)} GJ/${cy.outputMetric}`, py: py ? `${fmt(py.energyIntensityOutput, 2)} GJ/${py.outputMetric}` : "—" },
      ],
      inputsBreakdown: [
        { label: "Renewable GJ", value: `${fmt(cy.renewableEnergyGj)} GJ`, source: "C07 Energy & Fuel Log" },
        { label: "Non-Renewable GJ", value: `${fmt(cy.nonRenewableEnergyGj)} GJ`, source: "C07 Energy & Fuel Log" },
        { label: "Captive kWh Excluded", value: `${fmt(cy.excludedCaptiveKwh, 0)} kWh`, source: "Double-Count Guardrail" },
      ],
    },
    {
      key: "CORE_4_WASTE",
      no: 4,
      attribute: "Circularity / Waste Management",
      principle: "P6",
      brsrRef: "P6 E-Q9",
      sourceClusters: [2, 4, 9],
      primaryLabel: "Total Waste Generated (A–H)",
      cyValue: cy.totalWasteMt,
      pyValue: py?.totalWasteMt ?? 0,
      unit: "MT",
      yoyPct: py ? yoy(cy.totalWasteMt, py.totalWasteMt) : null,
      formula: "Recovery Intensity = (Recycled + Reused) / Total Waste (CPCB Streams A–H)",
      factorNote: `Vendor certificate relied: ${cy.vendorCertReliedAny ? "Yes (Mar 2025 Circular)" : "No"}`,
      xbrlTag: "in-capmkt:TotalWasteGenerated",
      subMetrics: [
        { label: "Recycled + Reused", cy: `${fmt(cy.recycledReusedMt)} MT`, py: py ? `${fmt(py.recycledReusedMt)} MT` : "—" },
        { label: "Recovery %", cy: `${fmt(cy.wasteRecoveryPct)}%`, py: py ? `${fmt(py.wasteRecoveryPct)}%` : "—" },
        { label: "PPP Intensity", cy: `${fmt(cy.wasteIntensityPpp)} MT/Cr PPP`, py: py ? `${fmt(py.wasteIntensityPpp)} MT/Cr PPP` : "—" },
        { label: "Output Intensity", cy: `${fmt(cy.wasteIntensityOutput, 3)} MT/${cy.outputMetric}`, py: py ? `${fmt(py.wasteIntensityOutput, 3)} MT/${py.outputMetric}` : "—" },
      ],
      inputsBreakdown: [
        { label: "CPCB Streams Logged", value: `${cyPeriod.wasteLogs.length} streams (A–H)`, source: "C09 Waste & EPR Log" },
        { label: "Vendor Certificate Relied", value: cy.vendorCertReliedAny ? "Yes" : "No", source: "C09 Mar 2025 Flag" },
      ],
    },
    {
      key: "CORE_5_WELLBEING_SAFETY",
      no: 5,
      attribute: "Employee Well-being & Safety",
      principle: "P3",
      brsrRef: "P3 E-Q1c, Q11",
      sourceClusters: [2, 6, 10],
      primaryLabel: "LTIFR (Combined Perm + Contract)",
      cyValue: cy.ltifr,
      pyValue: py?.ltifr ?? 0,
      unit: "per 1M hrs",
      yoyPct: py ? yoy(cy.ltifr, py.ltifr) : null,
      formula: "LTIFR = (Lost Time Injuries × 1,000,000) / Total Person-Hours; Wellbeing % = Spend / Revenue",
      factorNote: "Includes both permanent employees and contract workers per ISF Note",
      xbrlTag: "in-capmkt:LostTimeInjuryFrequencyRate",
      subMetrics: [
        { label: "Well-being Spend %", cy: `${fmt(cy.wellbeingSpendPct)}%`, py: py ? `${fmt(py.wellbeingSpendPct)}%` : "—" },
        { label: "Total Recordable (TRIR)", cy: fmt(cy.trir), py: py ? fmt(py.trir) : "—" },
        { label: "Fatalities", cy: `${cy.fatalitiesTotal}`, py: py ? `${py.fatalitiesTotal}` : "—" },
        { label: "Perm. Disabilities", cy: `${cy.permDisabilitiesTotal}`, py: py ? `${py.permDisabilitiesTotal}` : "—" },
      ],
      inputsBreakdown: [
        { label: "Total Person-Hours", value: fmt(cy.totalPersonHours, 0), source: "C10 Safety & Person-Hours" },
        { label: "Total LTIs", value: `${cy.totalLti}`, source: "C10 Safety & Person-Hours" },
        { label: "Audited Well-being Spend", value: `₹${fmt(cyPeriod.payrollRows?.auditedWellbeingSpendCr ?? 0)} Cr`, source: "C06 Payroll & Well-being" },
      ],
    },
    {
      key: "CORE_6_GENDER_DIVERSITY",
      no: 6,
      attribute: "Gender Diversity & POSH",
      principle: "P5",
      brsrRef: "P5 E-Q3b, Q7",
      sourceClusters: [5, 6, 12],
      primaryLabel: "Female Gross Wages %",
      cyValue: cy.femaleWagePct,
      pyValue: py?.femaleWagePct ?? 0,
      unit: "%",
      yoyPct: py ? yoy(cy.femaleWagePct, py.femaleWagePct) : null,
      formula: "Female Wage % = Gross Female Wages / Total Gross Wages",
      factorNote: "Paired with ICC POSH complaints reported, upheld, and % of female workforce",
      xbrlTag: "in-capmkt:PercentageOfGrossWagesPaidToFemales",
      subMetrics: [
        { label: "Female Workforce %", cy: `${fmt(cy.femaleWorkforcePct)}%`, py: py ? `${fmt(py.femaleWorkforcePct)}%` : "—" },
        { label: "POSH Reported", cy: `${cy.poshReported}`, py: py ? `${py.poshReported}` : "—" },
        { label: "POSH % of Female WF", cy: `${fmt(cy.poshPctOfFemale)}%`, py: py ? `${fmt(py.poshPctOfFemale)}%` : "—" },
        { label: "POSH Upheld", cy: `${cy.poshUpheld}`, py: py ? `${py.poshUpheld}` : "—" },
      ],
      inputsBreakdown: [
        { label: "Gross Female Wages", value: `₹${fmt(cyPeriod.payrollRows?.femaleGrossWagesCr ?? 0)} Cr`, source: "C06 Payroll & Well-being" },
        { label: "Total Gross Wages", value: `₹${fmt(cyPeriod.payrollRows?.totalGrossWagesCr ?? 0)} Cr`, source: "C06 Payroll & Well-being" },
        { label: "Female Headcount", value: `${cy.femaleWorkforce} / ${cy.totalWorkforce}`, source: "C05 Workforce Roster" },
      ],
    },
    {
      key: "CORE_7_INCLUSIVE_DEV",
      no: 7,
      attribute: "Inclusive Development",
      principle: "P8",
      brsrRef: "P8 E-Q4, Q5",
      sourceClusters: [2, 3, 5, 6],
      primaryLabel: "MSME Sourcing Share",
      cyValue: cy.msmePct,
      pyValue: py?.msmePct ?? 0,
      unit: "%",
      yoyPct: py ? yoy(cy.msmePct, py.msmePct) : null,
      formula: "MSME % = MSME Spend / Total Purchases; Smaller-Town % = (Rural+Semi-Urban+Urban)/Total",
      factorNote: "Indian entities only; work-location PIN codes mapped to RBI town tiers",
      xbrlTag: "in-capmkt:PercentageOfInputMaterialSourcedFromMSME",
      subMetrics: [
        { label: "Domestic Sourcing %", cy: `${fmt(cy.domesticPct)}%`, py: py ? `${fmt(py.domesticPct)}%` : "—" },
        { label: "Non-Metro Wages %", cy: `${fmt(cy.smallerTownWagePct)}%`, py: py ? `${fmt(py.smallerTownWagePct)}%` : "—" },
        { label: "Rural / Semi-Urban", cy: `${fmt(cy.ruralPct)}% / ${fmt(cy.semiUrbanPct)}%`, py: py ? `${fmt(py.ruralPct)}% / ${fmt(py.semiUrbanPct)}%` : "—" },
        { label: "Urban / Metro", cy: `${fmt(cy.urbanPct)}% / ${fmt(cy.metroPct)}%`, py: py ? `${fmt(py.urbanPct)}% / ${fmt(py.metroPct)}%` : "—" },
      ],
      inputsBreakdown: [
        { label: "MSME Vendor Spend", value: `₹${fmt(cy.msmeSpendCr)} Cr`, source: "C03 Vendor Ledger" },
        { label: "Total Purchases / COGS", value: `₹${fmt(cyPeriod.financials?.totalPurchasesCr ?? 0)} Cr`, source: "C02 Audited Financials" },
      ],
    },
    {
      key: "CORE_8_FAIRNESS",
      no: 8,
      attribute: "Fairness: DPO & Cyber PII",
      principle: "P1 / P9",
      brsrRef: "P1 E-Q8, P9 E-Q7",
      sourceClusters: [2, 13],
      primaryLabel: "Days Payable Outstanding (DPO)",
      cyValue: cy.dpoDays,
      pyValue: py?.dpoDays ?? 0,
      unit: "days",
      yoyPct: py ? yoy(cy.dpoDays, py.dpoDays) : null,
      formula: "DPO = (Accounts Payable × 365) / Cost of Goods & Services",
      factorNote: `XBRL ISO 8601 duration: P${Math.round(cy.dpoDays)}D | Cyber aligned to CERT-In Apr 2022`,
      xbrlTag: "in-capmkt:NumberOfDaysOfAccountsPayable",
      subMetrics: [
        { label: "XBRL Duration Tag", cy: `P${Math.round(cy.dpoDays)}D`, py: py ? `P${Math.round(py.dpoDays)}D` : "—" },
        { label: "CERT-In Incidents", cy: `${cy.certInCount}`, py: py ? `${py.certInCount}` : "—" },
        { label: "Customer PII Breach %", cy: `${fmt(cy.customerPiiBreachPct)}%`, py: py ? `${fmt(py.customerPiiBreachPct)}%` : "—" },
        { label: "Accounts Payable", cy: `₹${fmt(cyPeriod.financials?.accountsPayableCr ?? 0)} Cr`, py: py ? `₹${fmt(pyPeriod?.financials?.accountsPayableCr ?? 0)} Cr` : "—" },
      ],
      inputsBreakdown: [
        { label: "Accounts Payable", value: `₹${fmt(cyPeriod.financials?.accountsPayableCr ?? 0)} Cr`, source: "C02 Audited Financials" },
        { label: "Cost of Goods & Services", value: `₹${fmt(cyPeriod.financials?.totalPurchasesCr ?? 0)} Cr`, source: "C02 Audited Financials" },
        { label: "CERT-In PII Breaches", value: `${cyPeriod.cyberLog?.customerPiiBreachCount ?? 0} of ${cy.certInCount}`, source: "C13 Cyber & Data Breach" },
      ],
    },
    {
      key: "CORE_9_OPENNESS",
      no: 9,
      attribute: "Open-ness of Business",
      principle: "P1",
      brsrRef: "P1 E-Q9",
      sourceClusters: [2, 3],
      primaryLabel: "RPT Share of Purchases",
      cyValue: cy.rptPurchasePct,
      pyValue: py?.rptPurchasePct ?? 0,
      unit: "%",
      yoyPct: py ? yoy(cy.rptPurchasePct, py.rptPurchasePct) : null,
      formula: "RPT Share = RPT Value / Total (Purchases | Sales | Loans | Investments)",
      factorNote: "LODR Reg 2(1)(zb) + Trading House & Dealer concentration %",
      xbrlTag: "in-capmkt:ShareOfRelatedPartyTransactionsInPurchases",
      subMetrics: [
        { label: "Trading House %", cy: `${fmt(cy.tradingHousePct)}% (${cy.tradingHouseCount})`, py: py ? `${fmt(py.tradingHousePct)}% (${py.tradingHouseCount})` : "—" },
        { label: "Dealer Sales %", cy: `${fmt(cy.dealerPct)}% (${cy.dealerCount})`, py: py ? `${fmt(py.dealerPct)}% (${py.dealerCount})` : "—" },
        { label: "RPT Sales %", cy: `${fmt(cy.rptSalesPct)}%`, py: py ? `${fmt(py.rptSalesPct)}%` : "—" },
        { label: "RPT Loans / Inv. %", cy: `${fmt(cy.rptLoansPct)}% / ${fmt(cy.rptInvestmentsPct)}%`, py: py ? `${fmt(py.rptLoansPct)}% / ${fmt(py.rptInvestmentsPct)}%` : "—" },
      ],
      inputsBreakdown: [
        { label: "RPT Purchases", value: `₹${fmt(cyPeriod.financials?.rptPurchasesCr ?? 0)} Cr`, source: "C02 Audited Financials" },
        { label: "RPT Sales", value: `₹${fmt(cyPeriod.financials?.rptSalesCr ?? 0)} Cr`, source: "C02 Audited Financials" },
        { label: "Top-10 Trading Share", value: `${fmt(cy.topTenTradingSharePct)}%`, source: "C03 Vendor Ledger" },
      ],
    },
  ];

  // Anomaly Detection Engine
  const anomalies: AnomalyFlag[] = [];

  if (cy.hasCaptiveGuardrail) {
    anomalies.push({
      id: "anom-captive-diesel",
      severity: "warning",
      coreKpi: "Energy & GHG",
      clusterNo: 7,
      title: "Captive power double-counting prevented",
      detail: `${fmt(cy.excludedCaptiveKwh, 0)} kWh flagged is_self_generated=true was auto-excluded from Energy & Scope 2 because input Diesel/Coal is already logged.`,
    });
  }

  if ((cyPeriod.payrollRows?.femaleGrossWagesCr ?? 0) > (cyPeriod.payrollRows?.totalGrossWagesCr ?? 0)) {
    anomalies.push({
      id: "anom-female-wages",
      severity: "critical",
      coreKpi: "Gender Diversity",
      clusterNo: 6,
      title: "Female wages exceed total gross payroll",
      detail: "Gross female wages cannot exceed total gross payroll. Correct Cluster 06 before XBRL export.",
    });
  }

  if (!pyPeriod) {
    anomalies.push({
      id: "anom-missing-py",
      severity: "critical",
      coreKpi: "All Core KPIs",
      clusterNo: 1,
      title: "Missing Prior-Year (PY) comparative period",
      detail: "in-capmkt 2026-02-28 requires strict prior-year contexts on P3, P6, P8, and P9 hypercubes.",
    });
  }

  for (const kpi of coreKpis) {
    if (kpi.yoyPct !== null && Math.abs(kpi.yoyPct) > 25) {
      anomalies.push({
        id: `anom-yoy-${kpi.key}`,
        severity: "warning",
        coreKpi: kpi.attribute,
        clusterNo: kpi.sourceClusters[0],
        title: `>25% YoY swing detected (${kpi.yoyPct > 0 ? "+" : ""}${fmt(kpi.yoyPct, 1)}%)`,
        detail: `${kpi.primaryLabel} moved from ${fmt(kpi.pyValue)} ${kpi.unit} (PY) to ${fmt(kpi.cyValue)} ${kpi.unit} (CY). Attach rationale for assessor review.`,
      });
    }
  }

  if (cy.vendorCertReliedAny) {
    anomalies.push({
      id: "anom-waste-cert",
      severity: "info",
      coreKpi: "Circularity / Waste",
      clusterNo: 9,
      title: "Vendor certificate disclosure active (Mar 2025 Circular)",
      detail: "At least one CPCB waste stream relies on external vendor recycling certificates. Ensure PDF certificates are linked in Assessor Portal.",
    });
  }

  return { cy, py, sharedPpp, coreKpis, anomalies };
}
