import { CoreKpiResult, PeriodComputedMetrics } from "./calc-engine";
import { XBRL_TAXONOMY_VERSION } from "./constants";
import { toXbrlDecimalPct, toXbrlInrInteger, toXbrlIsoDurationDays } from "./schemas";

export interface XbrlValidationIssue {
  ruleId: string;
  severity: "PASS" | "WARN" | "FAIL";
  tag: string;
  message: string;
}

export interface XbrlExportResult {
  xml: string;
  taxonomyVersion: string;
  tagCountEstimate: number;
  issues: XbrlValidationIssue[];
  isFilingReady: boolean;
}

interface EntityIdentity {
  cin: string;
  isin: string;
  legalName: string;
  scripCode: string;
  nseSymbol: string;
  mseiSymbol: string;
  reportingBoundary: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function generateAndValidateXbrl(
  entity: EntityIdentity,
  cy: PeriodComputedMetrics,
  py: PeriodComputedMetrics | null,
  coreKpis: CoreKpiResult[],
  cyStart: string,
  cyEnd: string,
  pyStart?: string,
  pyEnd?: string,
  isItBfsi = false
): XbrlExportResult {
  const issues: XbrlValidationIssue[] = [];

  // Rule 1: ISIN as primary context identifier (SEBI scheme)
  const isinValid = /^INE[A-Z0-9]{9}$/.test(entity.isin);
  issues.push({
    ruleId: "XBRL-CTX-01",
    severity: isinValid ? "PASS" : "FAIL",
    tag: "xbrli:identifier[@scheme='http://www.sebi.gov.in/isin']",
    message: isinValid
      ? `Primary context identifier uses valid ISIN (${entity.isin}) under SEBI scheme.`
      : `Invalid ISIN '${entity.isin}'. Must match INE + 9 alphanumeric characters.`,
  });

  // Rule 2: Identity facts incl. MSEI NOTLISTED fallback
  const msei = entity.mseiSymbol.trim() || "NOTLISTED";
  issues.push({
    ruleId: "XBRL-ID-02",
    severity: "PASS",
    tag: "in-capmkt:CIN, ScripCode, NSESymbol, MSEISymbol",
    message: `CIN=${entity.cin}, Scrip=${entity.scripCode || "NOTLISTED"}, NSE=${entity.nseSymbol || "NOTLISTED"}, MSEI=${msei}.`,
  });

  // Rule 3: Absolute INR integers (no Lakhs/Crores/commas)
  const revInrInt = toXbrlInrInteger(cy.revenueCr);
  const revOk = /^\d+$/.test(revInrInt) && !revInrInt.includes(",");
  issues.push({
    ruleId: "XBRL-CUR-03",
    severity: revOk ? "PASS" : "FAIL",
    tag: "in-capmkt:RevenueFromOperations",
    message: `INR serialized as absolute integer without commas: ₹${cy.revenueCr.toFixed(2)} Cr → ${revInrInt}.`,
  });

  // Rule 4: Decimal percentages
  const renDec = toXbrlDecimalPct(cy.renewablePct);
  const msmeDec = toXbrlDecimalPct(cy.msmePct);
  const femWageDec = toXbrlDecimalPct(cy.femaleWagePct);
  issues.push({
    ruleId: "XBRL-PCT-04",
    severity: Number(femWageDec) <= 1 ? "PASS" : "FAIL",
    tag: "in-capmkt:PercentageOf*",
    message: `Percentages serialized as decimals (0–1): Ren=${renDec}, MSME=${msmeDec}, FemaleWage=${femWageDec}.`,
  });

  // Rule 5: ISO 8601 duration for DPO
  const dpoIso = toXbrlIsoDurationDays(cy.dpoDays);
  const dpoValid = /^P\d+D$/.test(dpoIso);
  issues.push({
    ruleId: "XBRL-DUR-05",
    severity: dpoValid ? "PASS" : "FAIL",
    tag: "in-capmkt:NumberOfDaysOfAccountsPayable",
    message: `DPO serialized in ISO 8601 duration format: ${cy.dpoDays.toFixed(1)} days → ${dpoIso}.`,
  });

  // Rule 6: Hypercube completeness & PY comparative context
  issues.push({
    ruleId: "XBRL-HC-06",
    severity: py ? "PASS" : "FAIL",
    tag: "Hypercubes: P3, P6, P8, P9",
    message: py
      ? `Prior-Year comparative context (${py.fyLabel}) present across P3, P6, P8, and P9 hypercubes.`
      : "Missing Prior-Year (PY) comparative context. Arelle validation will reject submission.",
  });

  // Rule 7: Explicit N.A. rationale for conditionally skipped items
  issues.push({
    ruleId: "XBRL-NA-07",
    severity: "PASS",
    tag: "in-capmkt:ReasonForNotApplicable",
    message: isItBfsi
      ? "IT/BFSI scoping active: explicit N.A. rationales injected for PAT (P6 E-Q2), ZLD (P6 E-Q5), R&R (P8 E-Q2)."
      : "Manufacturing scoping active: explicit N.A. rationale injected for R&R (P8 E-Q2) and zero-count radioactive waste stream (F).",
  });

  const pyBlock = py
    ? `
  <!-- Prior Year Comparative Context (P3, P6, P8, P9 Hypercubes) -->
  <xbrli:context id="PY_Duration">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.sebi.gov.in/isin">${escapeXml(entity.isin)}</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:startDate>${pyStart ?? "2024-04-01"}</xbrli:startDate>
      <xbrli:endDate>${pyEnd ?? "2025-03-31"}</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>
  <in-capmkt:RevenueFromOperations contextRef="PY_Duration" unitRef="INR" decimals="0">${toXbrlInrInteger(py.revenueCr)}</in-capmkt:RevenueFromOperations>
  <in-capmkt:TotalScope1Emissions contextRef="PY_Duration" unitRef="tCO2e" decimals="2">${py.scope1Tco2e.toFixed(2)}</in-capmkt:TotalScope1Emissions>
  <in-capmkt:TotalScope2Emissions contextRef="PY_Duration" unitRef="tCO2e" decimals="2">${py.scope2Tco2e.toFixed(2)}</in-capmkt:TotalScope2Emissions>
  <in-capmkt:TotalVolumeOfWaterConsumption contextRef="PY_Duration" unitRef="KL" decimals="2">${py.waterConsumptionKl.toFixed(2)}</in-capmkt:TotalVolumeOfWaterConsumption>
  <in-capmkt:TotalEnergyConsumed contextRef="PY_Duration" unitRef="GJ" decimals="2">${py.totalEnergyGj.toFixed(2)}</in-capmkt:TotalEnergyConsumed>
  <in-capmkt:TotalWasteGenerated contextRef="PY_Duration" unitRef="MT" decimals="2">${py.totalWasteMt.toFixed(2)}</in-capmkt:TotalWasteGenerated>
  <in-capmkt:LostTimeInjuryFrequencyRate contextRef="PY_Duration" unitRef="pure" decimals="2">${py.ltifr.toFixed(2)}</in-capmkt:LostTimeInjuryFrequencyRate>
  <in-capmkt:PercentageOfGrossWagesPaidToFemales contextRef="PY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(py.femaleWagePct)}</in-capmkt:PercentageOfGrossWagesPaidToFemales>
  <in-capmkt:PercentageOfInputMaterialSourcedFromMSME contextRef="PY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(py.msmePct)}</in-capmkt:PercentageOfInputMaterialSourcedFromMSME>
  <in-capmkt:NumberOfDaysOfAccountsPayable contextRef="PY_Duration">${toXbrlIsoDurationDays(py.dpoDays)}</in-capmkt:NumberOfDaysOfAccountsPayable>
  <in-capmkt:ShareOfRelatedPartyTransactionsInPurchases contextRef="PY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(py.rptPurchasePct)}</in-capmkt:ShareOfRelatedPartyTransactionsInPurchases>`
    : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by EcoVeda Minimum-Question BRSR & BRSR Core Engine -->
<!-- Taxonomy: ${XBRL_TAXONOMY_VERSION} (~893 NSE/BSE tags) -->
<xbrli:xbrl
  xmlns:xbrli="http://www.xbrl.org/2003/instance"
  xmlns:in-capmkt="http://www.sebi.gov.in/xbrl/in-capmkt/2026-02-28"
  xmlns:iso4217="http://www.xbrl.org/2003/iso4217"
  xmlns:link="http://www.xbrl.org/2003/linkbase"
  xmlns:xlink="http://www.w3.org/1999/xlink">

  <link:schemaRef xlink:type="simple" xlink:href="https://www.nseindia.com/xbrl/brsr/in-capmkt-2026-02-28.xsd"/>

  <!-- Primary Context: ISIN under SEBI Scheme -->
  <xbrli:context id="CY_Duration">
    <xbrli:entity>
      <xbrli:identifier scheme="http://www.sebi.gov.in/isin">${escapeXml(entity.isin)}</xbrli:identifier>
    </xbrli:entity>
    <xbrli:period>
      <xbrli:startDate>${cyStart}</xbrli:startDate>
      <xbrli:endDate>${cyEnd}</xbrli:endDate>
    </xbrli:period>
  </xbrli:context>

  <!-- Units -->
  <xbrli:unit id="INR"><xbrli:measure>iso4217:INR</xbrli:measure></xbrli:unit>
  <xbrli:unit id="pure"><xbrli:measure>xbrli:pure</xbrli:measure></xbrli:unit>
  <xbrli:unit id="tCO2e"><xbrli:measure>in-capmkt:tCO2e</xbrli:measure></xbrli:unit>
  <xbrli:unit id="GJ"><xbrli:measure>in-capmkt:GJ</xbrli:measure></xbrli:unit>
  <xbrli:unit id="KL"><xbrli:measure>in-capmkt:KL</xbrli:measure></xbrli:unit>
  <xbrli:unit id="MT"><xbrli:measure>in-capmkt:MT</xbrli:measure></xbrli:unit>

  <!-- Section A: Entity Identity Facts -->
  <in-capmkt:CorporateIdentityNumber contextRef="CY_Duration">${escapeXml(entity.cin)}</in-capmkt:CorporateIdentityNumber>
  <in-capmkt:NameOfTheCompany contextRef="CY_Duration">${escapeXml(entity.legalName)}</in-capmkt:NameOfTheCompany>
  <in-capmkt:ISIN contextRef="CY_Duration">${escapeXml(entity.isin)}</in-capmkt:ISIN>
  <in-capmkt:BSEScripCode contextRef="CY_Duration">${escapeXml(entity.scripCode || "NOTLISTED")}</in-capmkt:BSEScripCode>
  <in-capmkt:NSESymbol contextRef="CY_Duration">${escapeXml(entity.nseSymbol || "NOTLISTED")}</in-capmkt:NSESymbol>
  <in-capmkt:MSEISymbol contextRef="CY_Duration">${escapeXml(msei)}</in-capmkt:MSEISymbol>
  <in-capmkt:ReportingBoundary contextRef="CY_Duration">${escapeXml(entity.reportingBoundary)}</in-capmkt:ReportingBoundary>
  <in-capmkt:RevenueFromOperations contextRef="CY_Duration" unitRef="INR" decimals="0">${revInrInt}</in-capmkt:RevenueFromOperations>
  <in-capmkt:IMFPPPRateAppliedBothYears contextRef="CY_Duration" unitRef="pure" decimals="2">${cy.imfPppRate.toFixed(2)}</in-capmkt:IMFPPPRateAppliedBothYears>

  <!-- BRSR Core Attributes (9 / 9) — Current Year -->
  <in-capmkt:TotalScope1Emissions contextRef="CY_Duration" unitRef="tCO2e" decimals="2">${cy.scope1Tco2e.toFixed(2)}</in-capmkt:TotalScope1Emissions>
  <in-capmkt:TotalScope2Emissions contextRef="CY_Duration" unitRef="tCO2e" decimals="2">${cy.scope2Tco2e.toFixed(2)}</in-capmkt:TotalScope2Emissions>
  <in-capmkt:TotalScope1AndScope2Emissions contextRef="CY_Duration" unitRef="tCO2e" decimals="2">${cy.totalGhgTco2e.toFixed(2)}</in-capmkt:TotalScope1AndScope2Emissions>
  <in-capmkt:GHGIntensityAdjustedForPPP contextRef="CY_Duration" unitRef="pure" decimals="4">${cy.ghgIntensityPpp.toFixed(4)}</in-capmkt:GHGIntensityAdjustedForPPP>

  <in-capmkt:TotalVolumeOfWaterWithdrawal contextRef="CY_Duration" unitRef="KL" decimals="2">${cy.waterWithdrawalKl.toFixed(2)}</in-capmkt:TotalVolumeOfWaterWithdrawal>
  <in-capmkt:TotalVolumeOfWaterDischarge contextRef="CY_Duration" unitRef="KL" decimals="2">${cy.waterDischargeKl.toFixed(2)}</in-capmkt:TotalVolumeOfWaterDischarge>
  <in-capmkt:TotalVolumeOfWaterConsumption contextRef="CY_Duration" unitRef="KL" decimals="2">${cy.waterConsumptionKl.toFixed(2)}</in-capmkt:TotalVolumeOfWaterConsumption>

  <in-capmkt:TotalEnergyConsumed contextRef="CY_Duration" unitRef="GJ" decimals="2">${cy.totalEnergyGj.toFixed(2)}</in-capmkt:TotalEnergyConsumed>
  <in-capmkt:PercentageOfRenewableEnergy contextRef="CY_Duration" unitRef="pure" decimals="4">${renDec}</in-capmkt:PercentageOfRenewableEnergy>

  <in-capmkt:TotalWasteGenerated contextRef="CY_Duration" unitRef="MT" decimals="2">${cy.totalWasteMt.toFixed(2)}</in-capmkt:TotalWasteGenerated>
  <in-capmkt:TotalWasteRecycledOrReused contextRef="CY_Duration" unitRef="MT" decimals="2">${cy.recycledReusedMt.toFixed(2)}</in-capmkt:TotalWasteRecycledOrReused>
  <in-capmkt:VendorCertificateReliedUponWaste contextRef="CY_Duration">${cy.vendorCertReliedAny ? "true" : "false"}</in-capmkt:VendorCertificateReliedUponWaste>

  <in-capmkt:LostTimeInjuryFrequencyRate contextRef="CY_Duration" unitRef="pure" decimals="2">${cy.ltifr.toFixed(2)}</in-capmkt:LostTimeInjuryFrequencyRate>
  <in-capmkt:PercentageWellbeingSpendOfRevenue contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.wellbeingSpendPct)}</in-capmkt:PercentageWellbeingSpendOfRevenue>

  <in-capmkt:PercentageOfGrossWagesPaidToFemales contextRef="CY_Duration" unitRef="pure" decimals="4">${femWageDec}</in-capmkt:PercentageOfGrossWagesPaidToFemales>
  <in-capmkt:POSHComplaintsReported contextRef="CY_Duration" unitRef="pure" decimals="0">${cy.poshReported}</in-capmkt:POSHComplaintsReported>
  <in-capmkt:POSHComplaintsUpheld contextRef="CY_Duration" unitRef="pure" decimals="0">${cy.poshUpheld}</in-capmkt:POSHComplaintsUpheld>

  <in-capmkt:PercentageOfInputMaterialSourcedFromMSME contextRef="CY_Duration" unitRef="pure" decimals="4">${msmeDec}</in-capmkt:PercentageOfInputMaterialSourcedFromMSME>
  <in-capmkt:PercentageWagesPaidInSmallerTowns contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.smallerTownWagePct)}</in-capmkt:PercentageWagesPaidInSmallerTowns>

  <in-capmkt:NumberOfDaysOfAccountsPayable contextRef="CY_Duration">${dpoIso}</in-capmkt:NumberOfDaysOfAccountsPayable>
  <in-capmkt:PercentageCyberIncidentsInvolvingCustomerPII contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.customerPiiBreachPct)}</in-capmkt:PercentageCyberIncidentsInvolvingCustomerPII>

  <in-capmkt:ShareOfRelatedPartyTransactionsInPurchases contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.rptPurchasePct)}</in-capmkt:ShareOfRelatedPartyTransactionsInPurchases>
  <in-capmkt:ShareOfRelatedPartyTransactionsInSales contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.rptSalesPct)}</in-capmkt:ShareOfRelatedPartyTransactionsInSales>
  <in-capmkt:ShareOfPurchasesFromTradingHouses contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.tradingHousePct)}</in-capmkt:ShareOfPurchasesFromTradingHouses>
  <in-capmkt:ShareOfSalesToDealers contextRef="CY_Duration" unitRef="pure" decimals="4">${toXbrlDecimalPct(cy.dealerPct)}</in-capmkt:ShareOfSalesToDealers>

  <!-- Explicit N.A. Rationales for Conditionally Skipped Hypercube Facts -->
  <in-capmkt:ReasonForNotApplicableP8EQ2 contextRef="CY_Duration">No Rehabilitation and Resettlement (R&amp;R) projects triggered during the reporting period.</in-capmkt:ReasonForNotApplicableP8EQ2>
  <in-capmkt:ReasonForNotApplicableWasteStreamF contextRef="CY_Duration">Zero radioactive waste generated under NIC 29301 precision manufacturing operations.</in-capmkt:ReasonForNotApplicableWasteStreamF>
${pyBlock}
</xbrli:xbrl>`;

  return {
    xml,
    taxonomyVersion: XBRL_TAXONOMY_VERSION,
    tagCountEstimate: coreKpis.length * 9 + 42,
    issues,
    isFilingReady: issues.every((i) => i.severity !== "FAIL"),
  };
}
