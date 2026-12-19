import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Kaveri Precision Components Ltd. (FY 2024-25 PY & FY 2025-26 CY)...");

  // Clean existing seed if present
  await prisma.entity.deleteMany({ where: { cin: "L29301MH1994PLC081245" } });

  const entity = await prisma.entity.create({
    data: {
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
      nicCodesJson: JSON.stringify([
        { code: "29301", description: "Manufacture of diverse parts and accessories for motor vehicles", turnoverPct: 78 },
        { code: "28132", description: "Manufacture of precision fluid power components & valves", turnoverPct: 22 },
      ]),
      isManufacturing: true,
      isItBfsi: false,
      subsidiariesJson: JSON.stringify([
        { name: "Kaveri Precision Forgings Pvt Ltd", type: "Wholly-owned Subsidiary", holdingPct: 100, includedInEsg: true },
        { name: "Kaveri Thermal Coating LLP", type: "Joint Venture", holdingPct: 51, includedInEsg: true },
      ]),
      csrApplicable: true,
      pyLocked: true,
      filingLocked: false,
    },
  });

  // Sites (1 water-stressed in Hosur, 1 eco-sensitive adjacent in Pune)
  await prisma.site.createMany({
    data: [
      {
        entityId: entity.id,
        name: "Chakan Plant 1 (Forging & CNC)",
        siteType: "Plant",
        state: "Maharashtra",
        pinCode: "410501",
        rbiTownTier: "Semi-urban",
        waterStressed: false,
        ecoSensitive: true,
        latitude: 18.7606,
        longitude: 73.8636,
        zldImplemented: true,
        patDesignated: true,
      },
      {
        entityId: entity.id,
        name: "Hosur Plant 2 (EV Drivetrain)",
        siteType: "Plant",
        state: "Tamil Nadu",
        pinCode: "635126",
        rbiTownTier: "Semi-urban",
        waterStressed: true,
        ecoSensitive: false,
        latitude: 12.7409,
        longitude: 77.8253,
        zldImplemented: true,
        patDesignated: false,
      },
      {
        entityId: entity.id,
        name: "Sanand Plant 3 (Surface Coating)",
        siteType: "Plant",
        state: "Gujarat",
        pinCode: "382110",
        rbiTownTier: "Rural",
        waterStressed: false,
        ecoSensitive: false,
        latitude: 22.9923,
        longitude: 72.3812,
        zldImplemented: true,
        patDesignated: false,
      },
      {
        entityId: entity.id,
        name: "Pune Corporate HQ",
        siteType: "Office",
        state: "Maharashtra",
        pinCode: "411028",
        rbiTownTier: "Metro",
        waterStressed: false,
        ecoSensitive: false,
        latitude: 18.5158,
        longitude: 73.9272,
        zldImplemented: false,
        patDesignated: false,
      },
    ],
  });

  // Period 1: FY 2024-25 (Prior Year - Locked)
  const py = await prisma.reportingPeriod.create({
    data: {
      entityId: entity.id,
      fyLabel: "FY 2024-25",
      startDate: "2024-04-01",
      endDate: "2025-03-31",
      isPrior: true,
      isLocked: true,
    },
  });

  // Period 2: FY 2025-26 (Current Year - Active)
  const cy = await prisma.reportingPeriod.create({
    data: {
      entityId: entity.id,
      fyLabel: "FY 2025-26",
      startDate: "2025-04-01",
      endDate: "2026-03-31",
      isPrior: false,
      isLocked: false,
    },
  });

  // ---- CLUSTER 02: Audited Financials ----
  await prisma.auditedFinancial.createMany({
    data: [
      {
        periodId: py.id,
        revenueCr: 1680.5,
        otherIncomeCr: 22.4,
        totalPurchasesCr: 942.0,
        accountsPayableCr: 174.2,
        netWorthCr: 812.0,
        paidUpCapitalCr: 48.0,
        esgRdPct: 18.5,
        esgCapexPct: 14.2,
        csrSpendCr: 4.1,
        exportPctOfTurnover: 24.5,
        totalSalesToDealersCr: 460.0,
        totalLoansCr: 120.0,
        totalInvestmentsCr: 85.0,
        rptPurchasesCr: 68.5,
        rptSalesCr: 41.2,
        rptLoansCr: 12.0,
        rptInvestmentsCr: 15.0,
      },
      {
        periodId: cy.id,
        revenueCr: 1945.8,
        otherIncomeCr: 28.6,
        totalPurchasesCr: 1085.4,
        accountsPayableCr: 186.8,
        netWorthCr: 938.5,
        paidUpCapitalCr: 48.0,
        esgRdPct: 26.4,
        esgCapexPct: 21.8,
        csrSpendCr: 4.85,
        exportPctOfTurnover: 27.2,
        totalSalesToDealersCr: 530.0,
        totalLoansCr: 110.0,
        totalInvestmentsCr: 105.0,
        rptPurchasesCr: 71.2,
        rptSalesCr: 46.8,
        rptLoansCr: 10.5,
        rptInvestmentsCr: 18.0,
      },
    ],
  });

  // ---- CLUSTER 03: Vendor & Customer Ledger ----
  await prisma.vendorLedgerEntry.createMany({
    data: [
      // PY
      { periodId: py.id, vendorName: "Deccan Alloy Steels Pvt Ltd", category: "Raw Material", spendCr: 295.0, isMsme: false, isDomestic: true, isSustainable: true },
      { periodId: py.id, vendorName: "Sahyadri Precision Tools", category: "Raw Material", spendCr: 128.4, isMsme: true, isDomestic: true, isSustainable: true },
      { periodId: py.id, vendorName: "Kaveri Fasteners MSME Cluster", category: "Raw Material", spendCr: 112.0, isMsme: true, isDomestic: true, isSustainable: false },
      { periodId: py.id, vendorName: "Bharat Metal Trading House", category: "Trading House", spendCr: 145.0, isMsme: false, isDomestic: true, isTradingHouse: true, isTopTenTrading: true },
      { periodId: py.id, vendorName: "Nippon Special Bearings KK", category: "Raw Material", spendCr: 162.6, isMsme: false, isDomestic: false, isSustainable: true },
      { periodId: py.id, vendorName: "Western Auto Parts Dealers", category: "Dealer", spendCr: 278.0, isDealer: true, isTopTenDealer: true },
      { periodId: py.id, vendorName: "South India OEM Distributors", category: "Dealer", spendCr: 182.0, isDealer: true, isTopTenDealer: true },
      // CY
      { periodId: cy.id, vendorName: "Deccan Alloy Steels Pvt Ltd", category: "Raw Material", spendCr: 328.0, isMsme: false, isDomestic: true, isSustainable: true },
      { periodId: cy.id, vendorName: "Sahyadri Precision Tools", category: "Raw Material", spendCr: 162.5, isMsme: true, isDomestic: true, isSustainable: true },
      { periodId: cy.id, vendorName: "Kaveri Fasteners MSME Cluster", category: "Raw Material", spendCr: 148.2, isMsme: true, isDomestic: true, isSustainable: true },
      { periodId: cy.id, vendorName: "Coimbatore CNC Jobworks", category: "Services", spendCr: 58.6, isMsme: true, isDomestic: true, isSustainable: false },
      { periodId: cy.id, vendorName: "Bharat Metal Trading House", category: "Trading House", spendCr: 158.0, isMsme: false, isDomestic: true, isTradingHouse: true, isTopTenTrading: true },
      { periodId: cy.id, vendorName: "Nippon Special Bearings KK", category: "Raw Material", spendCr: 141.4, isMsme: false, isDomestic: false, isSustainable: true },
      { periodId: cy.id, vendorName: "Western Auto Parts Dealers", category: "Dealer", spendCr: 318.0, isDealer: true, isTopTenDealer: true },
      { periodId: cy.id, vendorName: "South India OEM Distributors", category: "Dealer", spendCr: 212.0, isDealer: true, isTopTenDealer: true },
    ],
  });

  // ---- CLUSTER 04: IMF PPP & Physical Output (SAME IMF PPP rate applied to CY & PY!) ----
  await prisma.operationalOutput.createMany({
    data: [
      { periodId: py.id, imfPppRate: 22.88, outputMetric: "MT", physicalOutput: 41200, notes: "FY 2024-25 finished forged & machined components (MT)" },
      { periodId: cy.id, imfPppRate: 22.88, outputMetric: "MT", physicalOutput: 46850, notes: "FY 2025-26 finished forged & machined components (MT); identical IMF PPP rate" },
    ],
  });

  // ---- CLUSTER 05: Workforce Roster Summary ----
  await prisma.workforceSummary.createMany({
    data: [
      {
        periodId: py.id,
        permEmpMale: 642, permEmpFemale: 138,
        otherEmpMale: 48, otherEmpFemale: 18,
        permWorkerMale: 920, permWorkerFemale: 112,
        otherWorkerMale: 685, otherWorkerFemale: 96,
        diffAbledEmpMale: 6, diffAbledEmpFemale: 3,
        diffAbledWorkerMale: 11, diffAbledWorkerFemale: 2,
        bodTotal: 9, bodFemale: 2, kmpTotal: 4, kmpFemale: 1,
        turnoverPermEmpPct: 11.4, turnoverPermWorkerPct: 8.6,
        unionMemberPermEmpPct: 0, unionMemberPermWorkerPct: 34.2,
        parentalReturnRatePct: 96.4, parentalRetentionRatePct: 91.2,
      },
      {
        periodId: cy.id,
        permEmpMale: 684, permEmpFemale: 176,
        otherEmpMale: 52, otherEmpFemale: 24,
        permWorkerMale: 948, permWorkerFemale: 148,
        otherWorkerMale: 640, otherWorkerFemale: 118,
        diffAbledEmpMale: 8, diffAbledEmpFemale: 4,
        diffAbledWorkerMale: 13, diffAbledWorkerFemale: 4,
        bodTotal: 9, bodFemale: 3, kmpTotal: 4, kmpFemale: 1,
        turnoverPermEmpPct: 9.8, turnoverPermWorkerPct: 7.4,
        unionMemberPermEmpPct: 0, unionMemberPermWorkerPct: 35.8,
        parentalReturnRatePct: 98.1, parentalRetentionRatePct: 94.0,
      },
    ],
  });

  // ---- CLUSTER 06: Payroll & Well-being Ledger ----
  await prisma.payrollSummary.createMany({
    data: [
      {
        periodId: py.id,
        totalGrossWagesCr: 198.4,
        femaleGrossWagesCr: 28.6,
        ruralWagesCr: 34.2,
        semiUrbanWagesCr: 96.8,
        urbanWagesCr: 18.4,
        metroWagesCr: 49.0,
        minWageCompliantPct: 100,
        pfDepositedPct: 100,
        gratuityDepositedPct: 100,
        esiDepositedPct: 100,
        auditedWellbeingSpendCr: 12.1,
        medianRemBodCr: 0.42,
        medianRemKmpCr: 1.85,
        medianRemEmpMaleCr: 0.098,
        medianRemEmpFemaleCr: 0.092,
      },
      {
        periodId: cy.id,
        totalGrossWagesCr: 224.6,
        femaleGrossWagesCr: 39.8, // triggers >25% YoY or healthy growth
        ruralWagesCr: 41.0,
        semiUrbanWagesCr: 112.4,
        urbanWagesCr: 19.8,
        metroWagesCr: 51.4,
        minWageCompliantPct: 100,
        pfDepositedPct: 100,
        gratuityDepositedPct: 100,
        esiDepositedPct: 100,
        auditedWellbeingSpendCr: 16.4,
        medianRemBodCr: 0.45,
        medianRemKmpCr: 2.02,
        medianRemEmpMaleCr: 0.106,
        medianRemEmpFemaleCr: 0.103,
      },
    ],
  });

  // ---- CLUSTER 07: Energy & Fuel Log (with captive power guardrail sample!) ----
  await prisma.energyFuelLog.createMany({
    data: [
      // PY
      { periodId: py.id, siteName: "Chakan Plant 1", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 14_200_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", billRef: "MSEDCL-FY25-CHK" },
      { periodId: py.id, siteName: "Hosur Plant 2", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 9_850_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", billRef: "TANGEDCO-FY25-HSR" },
      { periodId: py.id, siteName: "Chakan + Hosur Rooftop", sourceType: "Solar", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 5_100_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", billRef: "SOLAR-INV-FY25" },
      { periodId: py.id, siteName: "Sanand Plant 3", sourceType: "Diesel", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 420_000, unit: "L", gjFactor: 0.036, emissionFactor: 0.00268, efSource: "DESNZ 2026", billRef: "IOCL-FY25-SND" },
      { periodId: py.id, siteName: "Chakan Plant 1", sourceType: "PNG", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 1_850_000, unit: "SCM", gjFactor: 0.0385, emissionFactor: 0.00202, efSource: "DESNZ 2026", billRef: "MNGL-FY25-CHK" },
      // CY (Includes captive DG kWh flagged isSelfGenerated=true -> auto-excluded by guardrail!)
      { periodId: cy.id, siteName: "Chakan Plant 1", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 12_950_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", billRef: "MSEDCL-FY26-CHK" },
      { periodId: cy.id, siteName: "Hosur Plant 2", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: false, quantity: 8_600_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0.000675, efSource: "CEA FY 2025-26", billRef: "TANGEDCO-FY26-HSR" },
      { periodId: cy.id, siteName: "Chakan + Hosur Rooftop", sourceType: "Solar", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 8_450_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", billRef: "SOLAR-INV-FY26" },
      { periodId: cy.id, siteName: "Sanand Wind PPA", sourceType: "Wind", isRenewable: true, isElectricity: true, isSelfGenerated: false, quantity: 3_200_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "DESNZ 2026", billRef: "WIND-PPA-FY26" },
      { periodId: cy.id, siteName: "Sanand Plant 3", sourceType: "Diesel", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 315_000, unit: "L", gjFactor: 0.036, emissionFactor: 0.00268, efSource: "DESNZ 2026", billRef: "IOCL-FY26-SND" },
      { periodId: cy.id, siteName: "Sanand Captive DG Output", sourceType: "Grid Electricity", isRenewable: false, isElectricity: true, isSelfGenerated: true, quantity: 1_050_000, unit: "kWh", gjFactor: 0.0036, emissionFactor: 0, efSource: "Guardrail Excluded", billRef: "DG-METER-FY26" },
      { periodId: cy.id, siteName: "Chakan Plant 1", sourceType: "PNG", isRenewable: false, isElectricity: false, isSelfGenerated: false, quantity: 1_980_000, unit: "SCM", gjFactor: 0.0385, emissionFactor: 0.00202, efSource: "DESNZ 2026", processFugitiveT: 48.0, billRef: "MNGL-FY26-CHK" },
    ],
  });

  // ---- CLUSTER 08: Water & Air Log ----
  await prisma.waterAirLog.createMany({
    data: [
      {
        periodId: py.id,
        wdSurfaceKl: 28500, wdGroundKl: 19200, wdThirdPartyKl: 84200, wdSeawaterKl: 0, wdOtherKl: 0,
        disSurfaceKl: 0, disGroundKl: 0, disSeawaterKl: 0, disThirdPartyKl: 18400, disOtherKl: 2100,
        treatmentMatrixJson: JSON.stringify({ thirdParty: { untreated: 0, primary: 0, secondary: 6400, tertiary: 12000 } }),
        zldStatus: "Implemented at 2 of 3 manufacturing plants",
        noxMt: 14.8, soxMt: 8.6, pmMt: 6.2, popMt: 0, vocMt: 1.9, hapMt: 0.14,
      },
      {
        periodId: cy.id,
        wdSurfaceKl: 26100, wdGroundKl: 13800, wdThirdPartyKl: 81400, wdSeawaterKl: 0, wdOtherKl: 0,
        disSurfaceKl: 0, disGroundKl: 0, disSeawaterKl: 0, disThirdPartyKl: 15200, disOtherKl: 1800,
        treatmentMatrixJson: JSON.stringify({ thirdParty: { untreated: 0, primary: 0, secondary: 3200, tertiary: 12000 } }),
        zldStatus: "Implemented at 3 of 3 manufacturing plants (100% ZLD)",
        noxMt: 12.2, soxMt: 6.9, pmMt: 5.1, popMt: 0, vocMt: 1.4, hapMt: 0.11,
      },
    ],
  });

  // ---- CLUSTER 09: Waste & EPR Log (8 CPCB Streams A-H) ----
  await prisma.wasteEprLog.createMany({
    data: [
      // PY
      { periodId: py.id, streamCode: "A", streamName: "Plastic waste", generatedMt: 48.2, recycledMt: 41.0, reusedMt: 3.2, landfillMt: 4.0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: py.id, streamCode: "B", streamName: "E-waste", generatedMt: 3.4, recycledMt: 3.4, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: py.id, streamCode: "C", streamName: "Bio-medical waste", generatedMt: 0.3, incinerationMt: 0.3, vendorCertificateRelied: false },
      { periodId: py.id, streamCode: "D", streamName: "Construction & demolition", generatedMt: 22.0, reusedMt: 18.0, landfillMt: 4.0 },
      { periodId: py.id, streamCode: "E", streamName: "Battery waste", generatedMt: 4.8, recycledMt: 4.8, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: py.id, streamCode: "F", streamName: "Radioactive waste", generatedMt: 0 },
      { periodId: py.id, streamCode: "G", streamName: "Other Hazardous waste", generatedMt: 186.5, recycledMt: 98.0, otherRecoveryMt: 42.0, incinerationMt: 46.5, vendorCertificateRelied: true },
      { periodId: py.id, streamCode: "H", streamName: "Other Non-hazardous (Metal scrap)", generatedMt: 1480.0, recycledMt: 1365.0, reusedMt: 62.0, landfillMt: 53.0 },
      // CY
      { periodId: cy.id, streamCode: "A", streamName: "Plastic waste", generatedMt: 44.6, recycledMt: 40.8, reusedMt: 2.8, landfillMt: 1.0, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: cy.id, streamCode: "B", streamName: "E-waste", generatedMt: 3.8, recycledMt: 3.8, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: cy.id, streamCode: "C", streamName: "Bio-medical waste", generatedMt: 0.25, incinerationMt: 0.25, vendorCertificateRelied: false },
      { periodId: cy.id, streamCode: "D", streamName: "Construction & demolition", generatedMt: 14.5, reusedMt: 13.5, landfillMt: 1.0 },
      { periodId: cy.id, streamCode: "E", streamName: "Battery waste", generatedMt: 5.2, recycledMt: 5.2, vendorCertificateRelied: true, eprApplicable: true, eprCompliant: true },
      { periodId: cy.id, streamCode: "F", streamName: "Radioactive waste", generatedMt: 0 },
      { periodId: cy.id, streamCode: "G", streamName: "Other Hazardous waste", generatedMt: 168.4, recycledMt: 112.0, otherRecoveryMt: 34.4, incinerationMt: 22.0, vendorCertificateRelied: true },
      { periodId: cy.id, streamCode: "H", streamName: "Other Non-hazardous (Metal scrap)", generatedMt: 1590.0, recycledMt: 1495.0, reusedMt: 71.0, landfillMt: 24.0 },
    ],
  });

  // ---- CLUSTER 10: Safety & Person-Hours Log ----
  await prisma.safetyPersonHoursLog.createMany({
    data: [
      {
        periodId: py.id,
        permPersonHours: 3_620_000,
        contractPersonHours: 1_940_000,
        ltiEmp: 1, ltiWorker: 2,
        recordableEmp: 2, recordableWorker: 4,
        fatalitiesEmp: 0, fatalitiesWorker: 0,
        highConsequenceEmp: 0, highConsequenceWorker: 1,
        permDisabilityEmp: 0, permDisabilityWorker: 0,
        plantsHsAssessedPct: 100,
      },
      {
        periodId: cy.id,
        permPersonHours: 3_910_000,
        contractPersonHours: 1_890_000,
        ltiEmp: 0, ltiWorker: 1, // LTIFR drops significantly (>25% YoY anomaly alert!)
        recordableEmp: 1, recordableWorker: 2,
        fatalitiesEmp: 0, fatalitiesWorker: 0,
        highConsequenceEmp: 0, highConsequenceWorker: 0,
        permDisabilityEmp: 0, permDisabilityWorker: 0,
        plantsHsAssessedPct: 100,
      },
    ],
  });

  // ---- CLUSTER 11: Training & Appraisal Log ----
  await prisma.trainingAppraisalLog.createMany({
    data: [
      { periodId: py.id, ngrbcBodPct: 100, ngrbcKmpPct: 100, ngrbcEmpPct: 86.4, ngrbcWorkerPct: 72.1, hsEmpPct: 94.0, hsWorkerPct: 96.5, skillEmpPct: 88.2, skillWorkerPct: 78.0, humanRightsEmpPct: 82.0, humanRightsWorkerPct: 74.5, appraisalEmpPct: 98.2, appraisalWorkerPct: 92.4, valueChainTrainedPct: 38.0 },
      { periodId: cy.id, ngrbcBodPct: 100, ngrbcKmpPct: 100, ngrbcEmpPct: 94.2, ngrbcWorkerPct: 84.8, hsEmpPct: 97.5, hsWorkerPct: 99.1, skillEmpPct: 92.8, skillWorkerPct: 86.2, humanRightsEmpPct: 91.5, humanRightsWorkerPct: 83.4, appraisalEmpPct: 99.1, appraisalWorkerPct: 96.8, valueChainTrainedPct: 54.0 },
    ],
  });

  // ---- CLUSTER 12: Unified Grievance & Legal Register ----
  await prisma.grievanceLegalEntry.createMany({
    data: [
      { periodId: py.id, stakeholderGroup: "Employees", issueCategory: "POSH", filedCount: 1, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "ICC enquiry closed; mandatory refresher conducted." },
      { periodId: py.id, stakeholderGroup: "Workers", issueCategory: "H&S", filedCount: 6, pendingCount: 1, upheldCount: 2, fineInr: 0, appealFiled: false, correctiveAction: "Upgraded machine guarding at Hosur Plant 2." },
      { periodId: py.id, stakeholderGroup: "Customers", issueCategory: "Consumer", filedCount: 14, pendingCount: 2, upheldCount: 3, fineInr: 0, appealFiled: false, correctiveAction: "Batch replacement & tolerance audit completed." },
      { periodId: cy.id, stakeholderGroup: "Employees", issueCategory: "POSH", filedCount: 1, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "ICC concluded enquiry within 30 days; counselling offered." },
      { periodId: cy.id, stakeholderGroup: "Workers", issueCategory: "Wages", filedCount: 2, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "Overtime reconciliation settled with contractor." },
      { periodId: cy.id, stakeholderGroup: "Workers", issueCategory: "H&S", filedCount: 4, pendingCount: 0, upheldCount: 1, fineInr: 0, appealFiled: false, correctiveAction: "Added automated interlocks on hydraulic presses." },
      { periodId: cy.id, stakeholderGroup: "Customers", issueCategory: "Consumer", filedCount: 9, pendingCount: 1, upheldCount: 1, fineInr: 0, appealFiled: false, correctiveAction: "Improved laser-etched QR traceability on EV shafts." },
      { periodId: cy.id, stakeholderGroup: "Anonymous", issueCategory: "Anti-Bribery", filedCount: 0, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "Zero cases reported via Whistleblower hotline." },
      { periodId: cy.id, stakeholderGroup: "Investors", issueCategory: "Env Law", filedCount: 0, pendingCount: 0, upheldCount: 0, fineInr: 0, appealFiled: false, correctiveAction: "100% CTE/CTO valid across all 3 manufacturing plants." },
    ],
  });

  // ---- CLUSTER 13: Cyber & Data Breach Log ----
  await prisma.cyberDataBreachLog.createMany({
    data: [
      { periodId: py.id, certInIncidentsCount: 0, customerPiiBreachCount: 0, totalConsumerRequests: 14, impactSummary: "Zero CERT-In reportable breaches in FY 2024-25.", privacyPolicyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy", productRecallCount: 0, labellingTurnoverPct: 100 },
      { periodId: cy.id, certInIncidentsCount: 1, customerPiiBreachCount: 0, totalConsumerRequests: 9, impactSummary: "1 non-PII phishing attempt contained within 4 hours; reported per CERT-In April 2022 directive.", privacyPolicyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy", productRecallCount: 0, labellingTurnoverPct: 100 },
    ],
  });

  // ---- CLUSTER 14: Policy & Governance Vault (Section B Q1-Q12 x P1-P9) ----
  const allP = { P1: true, P2: true, P3: true, P4: true, P5: true, P6: true, P7: true, P8: true, P9: true };
  await prisma.policyDocument.createMany({
    data: [
      {
        entityId: entity.id,
        title: "Code of Conduct & Anti-Bribery Policy",
        fileName: "KPC_Code_of_Conduct_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/code-of-conduct",
        boardApprovedDate: "2025-05-14",
        isoCertifications: "ISO 37001",
        valueChainExt: true,
        reviewFrequency: "Annually",
        externalEvaluation: true,
        directorStatement: "Board Sustainability & Risk Committee oversees NGRBC compliance quarterly.",
        principlesJson: JSON.stringify({ ...allP, P2: false, P6: false, P8: false }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
      {
        entityId: entity.id,
        title: "POSH & Human Rights Policy",
        fileName: "KPC_POSH_Human_Rights_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/posh-hr",
        boardApprovedDate: "2025-05-14",
        isoCertifications: "SA 8000 Aligned",
        valueChainExt: true,
        reviewFrequency: "Annually",
        externalEvaluation: true,
        principlesJson: JSON.stringify({ P1: false, P2: false, P3: true, P4: false, P5: true, P6: false, P7: false, P8: true, P9: false }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
      {
        entityId: entity.id,
        title: "EHS, Climate & Zero-Waste Policy",
        fileName: "KPC_EHS_Climate_Policy_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/ehs-climate",
        boardApprovedDate: "2025-08-06",
        isoCertifications: "ISO 14001:2015, ISO 45001:2018",
        valueChainExt: true,
        reviewFrequency: "Annually",
        externalEvaluation: true,
        principlesJson: JSON.stringify({ P1: false, P2: true, P3: true, P4: false, P5: false, P6: true, P7: false, P8: false, P9: false }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
      {
        entityId: entity.id,
        title: "CSR Policy (u/s 135 Companies Act)",
        fileName: "KPC_CSR_Policy_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/csr",
        boardApprovedDate: "2025-05-14",
        isoCertifications: "—",
        valueChainExt: false,
        reviewFrequency: "Annually",
        externalEvaluation: false,
        principlesJson: JSON.stringify({ P1: false, P2: false, P3: false, P4: true, P5: false, P6: false, P7: false, P8: true, P9: false }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
      {
        entityId: entity.id,
        title: "Whistleblower & Vigil Mechanism",
        fileName: "KPC_Whistleblower_Vigil_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/whistleblower",
        boardApprovedDate: "2025-02-11",
        isoCertifications: "—",
        valueChainExt: true,
        reviewFrequency: "Biennially",
        externalEvaluation: true,
        principlesJson: JSON.stringify({ P1: true, P2: false, P3: true, P4: true, P5: true, P6: false, P7: true, P8: false, P9: false }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
      {
        entityId: entity.id,
        title: "Cybersecurity & Data Privacy Policy",
        fileName: "KPC_Cyber_DPDP_Policy_2025.pdf",
        policyUrl: "https://www.kaveriprecision.in/policies/cyber-privacy",
        boardApprovedDate: "2025-11-04",
        isoCertifications: "ISO 27001:2022",
        valueChainExt: false,
        reviewFrequency: "Annually",
        externalEvaluation: true,
        principlesJson: JSON.stringify({ P1: true, P2: false, P3: false, P4: false, P5: false, P6: false, P7: false, P8: false, P9: true }),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
    ],
  });

  // ---- CLUSTER 15: Qualitative & Stakeholder Cards ----
  await prisma.qualitativeStakeholderCard.createMany({
    data: [
      {
        periodId: cy.id,
        materialRisksJson: JSON.stringify([
          { topic: "Decarbonization & EV Transition", type: "Opportunity", rationale: "Rising OEM demand for low-carbon forged EV drivetrain components.", mitigation: "40% renewable PPA target by FY27 & solar expansion.", financialImpact: "Positive" },
          { topic: "Water Stress at Hosur Plant", type: "Risk", rationale: "Hosur cluster falls in CGWA water-stressed zone.", mitigation: "100% ZLD + rainwater harvesting ponds (18,000 KL/yr).", financialImpact: "Negative" },
          { topic: "Alloy Steel Price Volatility", type: "Risk", rationale: "Raw steel accounts for ~52% of COGS.", mitigation: "Dual-sourcing & index-linked OEM pass-through clauses.", financialImpact: "Negative" },
        ]),
        stakeholdersJson: JSON.stringify([
          { group: "Employees & Workers", vulnerable: "No", channel: "Townhalls, Works Committee, LMS", frequency: "Monthly" },
          { group: "Local Communities", vulnerable: "Yes", channel: "CSR Village Gram Sabha", frequency: "Quarterly" },
          { group: "Investors & Shareholders", vulnerable: "No", channel: "AGM, Earnings Calls, NSE Filings", frequency: "Quarterly" },
          { group: "MSME Suppliers", vulnerable: "Yes", channel: "Vendor Portal & Annual Meet", frequency: "Bi-annual" },
        ]),
        tradeAssociationsJson: JSON.stringify([
          { name: "ACMA (Automotive Component Manufacturers Association)", reach: "National" },
          { name: "CII (Confederation of Indian Industry)", reach: "National" },
          { name: "MCCIA Pune", reach: "State" },
          { name: "Hosur Industries Association", reach: "State" },
        ]),
        siaApplicable: false,
        rrApplicable: false,
        eiaSummary: "Valid Environment Clearance & CTO maintained for Chakan, Hosur & Sanand.",
        ghgProjectsSummary: "Added 3.2M kWh Wind PPA in Sanand and expanded rooftop solar by 65% YoY.",
        greenCreditsJson: JSON.stringify([
          { scheme: "Green Credit Programme (MoEFCC)", creditsGenerated: 1420, creditsProcured: 0, note: "Chakan watershed & afforestation belt (12 acres)" },
        ]),
      },
      {
        periodId: py.id,
        materialRisksJson: "[]",
        stakeholdersJson: "[]",
        tradeAssociationsJson: "[]",
        siaApplicable: false,
        rrApplicable: false,
        eiaSummary: "Valid CTO across all sites.",
        ghgProjectsSummary: "Rooftop solar commissioning Phase 1 completed.",
        greenCreditsJson: "[]",
      },
    ],
  });

  // ---- STEP 5: Value Chain Partners (>=2% rule, capped at 75%) ----
  await prisma.valueChainPartner.createMany({
    data: [
      { entityId: entity.id, partnerName: "Deccan Alloy Steels Pvt Ltd", partnerType: "Upstream", shareOfTurnoverPct: 30.2, tier: "Gold", status: "Submitted", useSpendProxy: false, energyGj: 48200, scope1Tco2e: 3120, scope2Tco2e: 1840, waterKl: 24500, wasteMt: 180, msmeRegistered: false },
      { entityId: entity.id, partnerName: "Sahyadri Precision Tools", partnerType: "Upstream", shareOfTurnoverPct: 15.0, tier: "Silver", status: "Submitted", useSpendProxy: false, energyGj: 11400, scope1Tco2e: 420, scope2Tco2e: 690, waterKl: 4200, wasteMt: 38, msmeRegistered: true },
      { entityId: entity.id, partnerName: "Bharat Metal Trading House", partnerType: "Upstream", shareOfTurnoverPct: 14.6, tier: "Bronze", status: "Proxy Fallback", useSpendProxy: true, scope1Tco2e: 890, scope2Tco2e: 540, msmeRegistered: false },
      { entityId: entity.id, partnerName: "Kaveri Fasteners MSME Cluster", partnerType: "Upstream", shareOfTurnoverPct: 13.7, tier: "Bronze", status: "Pending", useSpendProxy: true, msmeRegistered: true },
      { entityId: entity.id, partnerName: "Western Auto Parts Dealers", partnerType: "Downstream", shareOfTurnoverPct: 16.3, tier: "Silver", status: "Submitted", useSpendProxy: false, energyGj: 3200, scope1Tco2e: 140, scope2Tco2e: 280, waterKl: 950, wasteMt: 12, msmeRegistered: false },
    ],
  });

  // ---- STEP 6: Evidence Attachments & Maker-Checker Sign-Offs ----
  await prisma.evidenceAttachment.createMany({
    data: [
      { entityId: entity.id, coreKpiKey: "CORE_1_GHG", clusterNo: 7, fileName: "MSEDCL_TANGEDCO_Bills_FY26.pdf", docType: "Utility Bill", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { entityId: entity.id, coreKpiKey: "CORE_2_WATER", clusterNo: 8, fileName: "CGWA_Flowmeter_Log_FY26.pdf", docType: "Factory Filing", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { entityId: entity.id, coreKpiKey: "CORE_3_ENERGY", clusterNo: 7, fileName: "Wind_Solar_PPA_Invoices_FY26.pdf", docType: "Utility Bill", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { entityId: entity.id, coreKpiKey: "CORE_4_WASTE", clusterNo: 9, fileName: "MPCB_Form4_Recycler_Certs_FY26.pdf", docType: "Waste Certificate", fyLabel: "FY 2025-26", verifiedBy: "Plant Ops" },
      { entityId: entity.id, coreKpiKey: "CORE_5_WELLBEING_SAFETY", clusterNo: 10, fileName: "DISH_Factory_Safety_Register_FY26.pdf", docType: "Factory Filing", fyLabel: "FY 2025-26", verifiedBy: "EHS Head" },
      { entityId: entity.id, coreKpiKey: "CORE_6_GENDER_DIVERSITY", clusterNo: 6, fileName: "Audited_Payroll_Summary_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "HR VP" },
      { entityId: entity.id, coreKpiKey: "CORE_7_INCLUSIVE_DEV", clusterNo: 3, fileName: "Udyam_MSME_Vendor_Master_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "CFO" },
      { entityId: entity.id, coreKpiKey: "CORE_8_FAIRNESS", clusterNo: 2, fileName: "Audited_FS_Note18_Payables_FY26.pdf", docType: "Audit Extract", fyLabel: "FY 2025-26", verifiedBy: "CFO" },
      { entityId: entity.id, coreKpiKey: "CORE_9_OPENNESS", clusterNo: 2, fileName: "AOC2_RPT_Disclosure_FY26.pdf", docType: "Policy PDF", fyLabel: "FY 2025-26", verifiedBy: "Company Secretary" },
    ],
  });

  const signOffs = [
    { key: "CORE_1_GHG", maker: "EHS_PLANT_OPS", status: "Checker Approved", checker: "COMPANY_SECRETARY" },
    { key: "CORE_2_WATER", maker: "EHS_PLANT_OPS", status: "Checker Approved", checker: "COMPANY_SECRETARY" },
    { key: "CORE_3_ENERGY", maker: "EHS_PLANT_OPS", status: "Maker Submitted", checker: null },
    { key: "CORE_4_WASTE", maker: "EHS_PLANT_OPS", status: "Maker Submitted", checker: null },
    { key: "CORE_5_WELLBEING_SAFETY", maker: "EHS_PLANT_OPS", status: "Checker Approved", checker: "HR_PAYROLL" },
    { key: "CORE_6_GENDER_DIVERSITY", maker: "HR_PAYROLL", status: "Checker Approved", checker: "FINANCE_CFO" },
    { key: "CORE_7_INCLUSIVE_DEV", maker: "FINANCE_CFO", status: "Checker Approved", checker: "COMPANY_SECRETARY" },
    { key: "CORE_8_FAIRNESS", maker: "FINANCE_CFO", status: "Maker Submitted", checker: null },
    { key: "CORE_9_OPENNESS", maker: "FINANCE_CFO", status: "Checker Approved", checker: "COMPANY_SECRETARY" },
  ];

  await prisma.kpiSignOff.createMany({
    data: signOffs.map((s) => ({
      entityId: entity.id,
      coreKpiKey: s.key,
      status: s.status,
      makerRole: s.maker,
      checkerRole: s.checker,
      signedAt: s.checker ? new Date() : null,
    })),
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
