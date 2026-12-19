import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  ShadingType,
} from "docx";
import { WorkspaceState, computeWorkspaceDerived } from "./workspace-store";

const cellBorder = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
};

const hdrCell = (text: string, widthPct?: number) =>
  new TableCell({
    borders: cellBorder,
    shading: { type: ShadingType.CLEAR, fill: "0F172A" },
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, color: "FFFFFF", size: 18, font: "Calibri" })],
      }),
    ],
  });

const txtCell = (text: string, bold = false) =>
  new TableCell({
    borders: cellBorder,
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold, color: "1E293B", size: 18, font: "Calibri" })],
      }),
    ],
  });

const fmt = (n: number, d = 2) =>
  Number.isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }) : "0.00";

function makeTable(headers: string[], rows: string[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h) => hdrCell(h)) }),
      ...rows.map((r) => new TableRow({ children: r.map((c, idx) => txtCell(c, idx === 0)) })),
    ],
  });
}

export async function downloadBrsrDocx(ws: WorkspaceState): Promise<void> {
  const { computed, conditionalSkips } = computeWorkspaceDerived(ws);
  const { entity, cyPeriod, pyPeriod } = ws;
  const cy = computed.cy;
  const py = computed.py;

  const principles = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9"];

  const secBRows = [
    ["Q1a. Policy covers each principle", ...principles.map((p) => (ws.policies.some((pol) => pol.principles[p]) ? "Yes" : "No"))],
    ["Q1b. Approved by Board", ...principles.map((p) => (ws.policies.some((pol) => pol.principles[p] && pol.boardApprovedDate) ? "Yes" : "No"))],
    ["Q1c. Web link available", ...principles.map((p) => (ws.policies.some((pol) => pol.principles[p] && pol.policyUrl) ? "Yes" : "No"))],
    ["Q3. Extends to Value Chain", ...principles.map((p) => (ws.policies.some((pol) => pol.principles[p] && pol.valueChainExt) ? "Yes" : "No"))],
  ];

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            heading: HeadingLevel.TITLE,
            children: [
              new TextRun({
                text: "BUSINESS RESPONSIBILITY & SUSTAINABILITY REPORT (BRSR)",
                bold: true,
                color: "045940",
                size: 30,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `SEBI Annexure I & II Format  |  ${entity.legalName || "Unnamed Entity"}  |  ${cyPeriod.fyLabel}`,
                bold: true,
                size: 22,
                color: "0F172A",
              }),
            ],
            spacing: { after: 120 },
          }),
          makeTable(
            ["Attribute", "Value"],
            [
              ["Corporate Identity Number (CIN)", entity.cin || "—"],
              ["ISIN (XBRL Context ID)", entity.isin || "—"],
              ["BSE Scrip / NSE / MSEI Symbol", `${entity.scripCode || "NOTLISTED"} / ${entity.nseSymbol || "NOTLISTED"} / ${entity.mseiSymbol || "NOTLISTED"}`],
              ["Financial Year (CY / PY)", `${cyPeriod.fyLabel} (PY: ${pyPeriod.fyLabel})`],
              ["Reporting Boundary", entity.reportingBoundary],
              ["Assurance / Assessment Status", entity.assuranceStatus || "Pending"],
              ["Shared IMF PPP Rate (CY & PY)", `${computed.sharedPpp} INR/Intl$`],
            ]
          ),

          new Paragraph({ text: "", spacing: { before: 240 } }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: "BRSR Core Executive Summary (9 Attributes)" }),
          makeTable(
            ["#", "BRSR Core Attribute", "Ref", `CY (${cyPeriod.fyLabel})`, `PY (${pyPeriod.fyLabel})`, "Unit"],
            computed.coreKpis.map((k) => [
              String(k.no),
              k.attribute,
              k.brsrRef,
              fmt(k.cyValue),
              fmt(k.pyValue),
              k.unit,
            ])
          ),

          new Paragraph({ text: "", spacing: { before: 240 } }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: "Section A: General Disclosures (Q1–Q26)" }),
          makeTable(
            ["Disclosure", "Details"],
            [
              ["Q1–Q2. CIN & Name of Entity", `${entity.cin || "—"} | ${entity.legalName || "—"}`],
              ["Q3–Q7. Year / Addresses / Contact", `${entity.yearOfIncorporation} | ${entity.registeredAddress || "—"} | ${entity.email || "—"}`],
              ["Q13. Reporting Boundary", entity.reportingBoundary],
              ["Q14. Paid-up Capital / Net Worth", `₹${fmt(cyPeriod.financials.paidUpCapitalCr)} Cr / ₹${fmt(cyPeriod.financials.netWorthCr)} Cr`],
              ["Q16. NIC Codes", entity.nicCodes.map((n) => `${n.code} (${n.turnoverPct}%)`).join(", ") || "—"],
              ["Q18. Operating Locations", `${entity.sites.length} total (${entity.sites.filter((s) => s.siteType === "Plant").length} Plants)`],
              ["Q20a. Total Workforce (CY)", `${cy.totalWorkforce} (${fmt(cy.femaleWorkforcePct, 1)}% Female)`],
              ["Q21. Women Representation (BoD / KMP)", `BoD: ${cyPeriod.workforceRows.bodFemale}/${cyPeriod.workforceRows.bodTotal} | KMP: ${cyPeriod.workforceRows.kmpFemale}/${cyPeriod.workforceRows.kmpTotal}`],
              ["Q22. Turnover Rate (Perm Emp / Worker)", `CY: ${cyPeriod.workforceRows.turnoverPermEmpPct}% / ${cyPeriod.workforceRows.turnoverPermWorkerPct}%`],
              ["Q24. CSR u/s 135", `${entity.csrApplicable ? "Applicable" : "Not Applicable"} | Spend: ₹${fmt(cyPeriod.financials.csrSpendCr)} Cr`],
              ["Q25. Grievance Categories Tracked", `${cyPeriod.grievances.length} active entries`],
              ["Q26. Material Risks / Opportunities", `${cyPeriod.qualitative.materialRisks.length} identified topics`],
            ]
          ),

          new Paragraph({ text: "", spacing: { before: 240 } }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: "Section B: Management & Process Disclosures (Q1–Q12 × P1–P9)" }),
          makeTable(["Question", ...principles], secBRows),
          new Paragraph({
            spacing: { before: 120 },
            children: [
              new TextRun({ text: "Q7. Director's Statement: ", bold: true, size: 18 }),
              new TextRun({ text: entity.directorStatement || "Not provided.", size: 18 }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Q8. Board Committee: ", bold: true, size: 18 }),
              new TextRun({ text: `${entity.boardCommitteeName || "—"} (Review: ${entity.reviewFrequency}, External Eval: ${entity.externalEvaluation ? "Yes" : "No"})`, size: 18 }),
            ],
          }),

          new Paragraph({ text: "", spacing: { before: 240 } }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: "Section C: Principle-Wise Performance Disclosures (P1–P9)" }),
          makeTable(
            ["Principle & Ref", "Essential Disclosure Metric", `CY (${cyPeriod.fyLabel})`, `PY (${pyPeriod.fyLabel})`],
            [
              ["P1 E-Q1", "Training Coverage (BoD / KMP / Emp / Worker %)", `${cyPeriod.trainingLog.ngrbcBodPct} / ${cyPeriod.trainingLog.ngrbcKmpPct} / ${cyPeriod.trainingLog.ngrbcEmpPct} / ${cyPeriod.trainingLog.ngrbcWorkerPct}%`, `${pyPeriod.trainingLog.ngrbcEmpPct}% Emp`],
              ["P1 E-Q8 (Core)", "Days Payable Outstanding (DPO)", `${fmt(cy.dpoDays, 1)} days (P${Math.round(cy.dpoDays)}D)`, `${py ? fmt(py.dpoDays, 1) : "—"} days`],
              ["P1 E-Q9 (Core)", "RPT Purchases % / Trading House % / Dealer %", `${fmt(cy.rptPurchasePct)}% / ${fmt(cy.tradingHousePct)}% / ${fmt(cy.dealerPct)}%`, `${py ? fmt(py.rptPurchasePct) : "—"}%`],
              ["P2 E-Q1", "R&D / CapEx in ESG Tech (%)", `${cyPeriod.financials.esgRdPct}% / ${cyPeriod.financials.esgCapexPct}%`, `${pyPeriod.financials.esgRdPct}% / ${pyPeriod.financials.esgCapexPct}%`],
              ["P3 E-Q1c (Core)", "Audited Well-being Spend (% of Revenue)", `${fmt(cy.wellbeingSpendPct)}%`, `${py ? fmt(py.wellbeingSpendPct) : "—"}%`],
              ["P3 E-Q11 (Core)", "LTIFR (Combined Perm + Contract)", `${fmt(cy.ltifr)} per 1M hrs`, `${py ? fmt(py.ltifr) : "—"}`],
              ["P5 E-Q3b (Core)", "Gross Female Wages (% of Total Wages)", `${fmt(cy.femaleWagePct)}%`, `${py ? fmt(py.femaleWagePct) : "—"}%`],
              ["P5 E-Q7 (Core)", "POSH Complaints Reported / Upheld", `${cy.poshReported} / ${cy.poshUpheld}`, `${py ? `${py.poshReported} / ${py.poshUpheld}` : "—"}`],
              ["P6 E-Q1 (Core)", "Total Energy Consumed (GJ) / % Renewable", `${fmt(cy.totalEnergyGj)} GJ (${fmt(cy.renewablePct)}%)`, `${py ? `${fmt(py.totalEnergyGj)} GJ` : "—"}`],
              ["P6 E-Q3 (Core)", "Total Water Consumption (KL)", `${fmt(cy.waterConsumptionKl, 0)} KL`, `${py ? `${fmt(py.waterConsumptionKl, 0)} KL` : "—"}`],
              ["P6 E-Q6", "Air Emissions (NOx / SOx / PM in MT)", `${cyPeriod.waterAirLog.noxMt} / ${cyPeriod.waterAirLog.soxMt} / ${cyPeriod.waterAirLog.pmMt} MT`, `${pyPeriod.waterAirLog.noxMt} / ${pyPeriod.waterAirLog.soxMt} / ${pyPeriod.waterAirLog.pmMt} MT`],
              ["P6 E-Q7 (Core)", "Total Scope 1 + Scope 2 (tCO₂e)", `${fmt(cy.totalGhgTco2e)} tCO₂e`, `${py ? `${fmt(py.totalGhgTco2e)} tCO₂e` : "—"}`],
              ["P6 E-Q9 (Core)", "Total Waste (MT) / Recovery %", `${fmt(cy.totalWasteMt)} MT (${fmt(cy.wasteRecoveryPct)}%)`, `${py ? `${fmt(py.totalWasteMt)} MT` : "—"}`],
              ["P8 E-Q4 (Core)", "MSME Sourcing % / Domestic Sourcing %", `${fmt(cy.msmePct)}% / ${fmt(cy.domesticPct)}%`, `${py ? `${fmt(py.msmePct)}%` : "—"}`],
              ["P8 E-Q5 (Core)", "Non-Metro (Smaller-Town) Wage Share %", `${fmt(cy.smallerTownWagePct)}%`, `${py ? `${fmt(py.smallerTownWagePct)}%` : "—"}`],
              ["P9 E-Q7 (Core)", "CERT-In Cyber Incidents / Customer PII %", `${cy.certInCount} / ${fmt(cy.customerPiiBreachPct)}%`, `${py ? `${py.certInCount} / ${fmt(py.customerPiiBreachPct)}%` : "—"}`],
            ]
          ),

          new Paragraph({ text: "", spacing: { before: 240 } }),
          new Paragraph({ heading: HeadingLevel.HEADING_2, text: "Conditionally Skipped / Not Applicable Rationales" }),
          makeTable(
            ["Disclosure", "Status", "Scoping Rationale"],
            conditionalSkips.map((sk) => [sk.disclosure, sk.status === "SKIPPED" ? "Not Applicable" : "Active", sk.reason])
          ),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `SEBI_BRSR_${entity.nseSymbol || entity.legalName.replace(/\s+/g, "_") || "Draft"}_${cyPeriod.fyLabel.replace(/\s+/g, "_")}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
