"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { downloadBrsrDocx } from "@/lib/docx-exporter";
import { Printer, FileText, FileCode2, CheckCircle2, AlertTriangle } from "lucide-react";

const PRINCIPLES = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9"] as const;

export default function ReportPreviewPage() {
  const { workspace, derived } = useApp();
  const [exportingDocx, setExportingDocx] = useState(false);

  const { entity, cyPeriod, pyPeriod, policies } = workspace;
  const { computed, xbrl, conditionalSkips } = derived;
  const cy = computed.cy;
  const py = computed.py;

  const fmt = (n: number, d = 2) =>
    Number.isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }) : "0.00";

  const handleDownloadXbrl = () => {
    const blob = new Blob([xbrl.xml], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SEBI_BRSR_${entity.nseSymbol || "CUSTOM"}_${cyPeriod.fyLabel.replace(/\s+/g, "_")}_in-capmkt-2026-02-28.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDocx = async () => {
    try {
      setExportingDocx(true);
      await downloadBrsrDocx(workspace);
    } finally {
      setExportingDocx(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Action Toolbar (Hidden in print/PDF) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0F172A] pb-4">
        <div>
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
            SEBI Annexure I &amp; II · Live Render from 15 Clusters
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
            BRSR Report Preview &amp; Export
          </h1>
          <p className="mt-0.5 text-xs text-[#475569]">
            Zero hardcoded dummy values. Reflects your exact current workspace ({workspace.mode === "blank" ? "Blank / Custom Mode" : "Demo Data"}).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#0F172A] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F4F6F8]"
          >
            <Printer className="h-3.5 w-3.5" /> Download BRSR PDF
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={handleDownloadDocx}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
          >
            <FileText className="h-3.5 w-3.5" /> {exportingDocx ? "Generating DOCX..." : "Download BRSR Word (.docx)"}
          </button>
          <button
            type="button"
            onClick={handleDownloadXbrl}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#045940]"
          >
            <FileCode2 className="h-3.5 w-3.5" /> Download BRSR XBRL (.xml)
          </button>
        </div>
      </div>

      {/* Formal Printable Report Container */}
      <article className="space-y-8 border border-[#CBD5E1] bg-white p-6 md:p-10 print:border-none print:p-0">
        {/* Cover Header */}
        <header className="border-b-2 border-[#0F172A] pb-5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#045940]">
            SEBI (LODR) Regulations, 2015 · Regulation 34(2)(f) · Annexure I &amp; II
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#0F172A] md:text-3xl">
            Business Responsibility &amp; Sustainability Report (BRSR)
          </h2>
          <p className="mt-1 text-base font-medium text-[#1E293B]">
            {entity.legalName || "— (Enter Legal Name in Cluster 01)"}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#CBD5E1] pt-3 text-xs sm:grid-cols-4">
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">CIN</div>
              <div className="font-mono font-medium text-[#0F172A]">{entity.cin || "—"}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">ISIN</div>
              <div className="font-mono font-medium text-[#0F172A]">{entity.isin || "—"}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">Financial Year</div>
              <div className="font-medium text-[#0F172A]">{cyPeriod.fyLabel} (PY: {pyPeriod.fyLabel})</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">Boundary / Assurance</div>
              <div className="font-medium text-[#0F172A]">{entity.reportingBoundary} · {entity.assuranceStatus}</div>
            </div>
          </div>
        </header>

        {/* BRSR Core Executive Summary Table */}
        <section className="break-inside-avoid">
          <h3 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
            BRSR Core Executive Summary (9 Mandatory Attributes)
          </h3>
          <table className="brsr-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Attribute</th>
                <th>Ref</th>
                <th className="text-right">CY ({cyPeriod.fyLabel})</th>
                <th className="text-right">PY ({pyPeriod.fyLabel})</th>
                <th>Unit</th>
                <th>Primary Intensity / Note</th>
              </tr>
            </thead>
            <tbody>
              {computed.coreKpis.map((kpi) => (
                <tr key={kpi.key}>
                  <td className="font-mono text-xs">{kpi.no}</td>
                  <td className="font-medium text-[#0F172A]">{kpi.attribute}</td>
                  <td className="font-mono text-[11px] text-[#045940]">{kpi.brsrRef}</td>
                  <td className="font-mono-num text-right font-semibold text-[#045940]">{fmt(kpi.cyValue)}</td>
                  <td className="font-mono-num text-right text-[#475569]">{fmt(kpi.pyValue)}</td>
                  <td className="font-mono text-[11px]">{kpi.unit}</td>
                  <td className="text-[11px] text-[#475569]">
                    {kpi.subMetrics[0]?.label}: {kpi.subMetrics[0]?.cy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Section A: General Disclosures (Q1–Q26) */}
        <section className="print-break break-inside-avoid">
          <h3 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
            Section A: General Disclosures (Q1–Q26)
          </h3>
          <table className="brsr-table">
            <thead>
              <tr>
                <th className="w-28">Ref</th>
                <th className="w-64">Disclosure</th>
                <th>Reported Value</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="font-mono text-xs">Q1–Q2</td><td>CIN &amp; Legal Name</td><td>{entity.cin || "—"} | {entity.legalName || "—"}</td></tr>
              <tr><td className="font-mono text-xs">Q3–Q7</td><td>Year / Address / Contact</td><td>{entity.yearOfIncorporation} | {entity.registeredAddress || "—"} | {entity.email || "—"}</td></tr>
              <tr><td className="font-mono text-xs">Q10</td><td>Stock Exchanges (Scrip / NSE / MSEI)</td><td className="font-mono text-xs">{entity.scripCode || "NOTLISTED"} / {entity.nseSymbol || "NOTLISTED"} / {entity.mseiSymbol || "NOTLISTED"}</td></tr>
              <tr><td className="font-mono text-xs">Q13</td><td>Reporting Boundary</td><td>{entity.reportingBoundary}</td></tr>
              <tr><td className="font-mono text-xs">Q14</td><td>Paid-up Capital / Net Worth</td><td className="font-mono-num">₹{fmt(cyPeriod.financials.paidUpCapitalCr)} Cr / ₹{fmt(cyPeriod.financials.netWorthCr)} Cr</td></tr>
              <tr><td className="font-mono text-xs">Q16</td><td>Business Activities (NIC)</td><td>{entity.nicCodes.map((n) => `${n.code} — ${n.description} (${n.turnoverPct}%)`).join("; ") || "—"}</td></tr>
              <tr><td className="font-mono text-xs">Q18</td><td>Operating Locations</td><td>{entity.sites.length} total ({entity.sites.filter((s) => s.siteType === "Plant").length} Plants, {entity.sites.filter((s) => s.waterStressed).length} water-stressed, {entity.sites.filter((s) => s.ecoSensitive).length} eco-sensitive)</td></tr>
              <tr><td className="font-mono text-xs">Q20a</td><td>Employees &amp; Workers (Total)</td><td className="font-mono-num">{cy.totalWorkforce} (Female: {cy.femaleWorkforce}, {fmt(cy.femaleWorkforcePct, 1)}%)</td></tr>
              <tr><td className="font-mono text-xs">Q21</td><td>Women Representation (BoD / KMP)</td><td>BoD: {cyPeriod.workforceRows.bodFemale}/{cyPeriod.workforceRows.bodTotal} | KMP: {cyPeriod.workforceRows.kmpFemale}/{cyPeriod.workforceRows.kmpTotal}</td></tr>
              <tr><td className="font-mono text-xs">Q22</td><td>Turnover Rate (Perm Emp / Worker)</td><td>CY: {cyPeriod.workforceRows.turnoverPermEmpPct}% / {cyPeriod.workforceRows.turnoverPermWorkerPct}% (PY: {pyPeriod.workforceRows.turnoverPermEmpPct}% / {pyPeriod.workforceRows.turnoverPermWorkerPct}%)</td></tr>
              <tr><td className="font-mono text-xs">Q23</td><td>Subsidiaries / JVs</td><td>{entity.subsidiaries.map((s) => `${s.name} (${s.holdingPct}%)`).join("; ") || "None"}</td></tr>
              <tr><td className="font-mono text-xs">Q24</td><td>CSR u/s 135 Applicability</td><td>{entity.csrApplicable ? "Yes" : "No"} | Spend: ₹{fmt(cyPeriod.financials.csrSpendCr)} Cr</td></tr>
              <tr><td className="font-mono text-xs">Q25</td><td>Grievances Logged</td><td>{cyPeriod.grievances.length} categories tracked ({cyPeriod.grievances.reduce((s, g) => s + g.filedCount, 0)} filed)</td></tr>
              <tr><td className="font-mono text-xs">Q26</td><td>Material Risks &amp; Opportunities</td><td>{cyPeriod.qualitative.materialRisks.map((r) => `${r.topic} [${r.type}]`).join(", ") || "—"}</td></tr>
            </tbody>
          </table>
        </section>

        {/* Section B: Management & Process Disclosures */}
        <section className="break-inside-avoid">
          <h3 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
            Section B: Management &amp; Process Disclosures (Q1–Q12 × P1–P9)
          </h3>
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Question</th>
                {PRINCIPLES.map((p) => (
                  <th key={p} className="text-center">{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Q1a. Policy covers each principle</td>
                {PRINCIPLES.map((p) => (
                  <td key={p} className="text-center font-mono text-xs">{policies.some((pol) => pol.principles[p]) ? "Yes" : "No"}</td>
                ))}
              </tr>
              <tr>
                <td>Q1b. Approved by Board</td>
                {PRINCIPLES.map((p) => (
                  <td key={p} className="text-center font-mono text-xs">{policies.some((pol) => pol.principles[p] && pol.boardApprovedDate) ? "Yes" : "No"}</td>
                ))}
              </tr>
              <tr>
                <td>Q1c. Web link available</td>
                {PRINCIPLES.map((p) => (
                  <td key={p} className="text-center font-mono text-xs">{policies.some((pol) => pol.principles[p] && pol.policyUrl) ? "Yes" : "No"}</td>
                ))}
              </tr>
              <tr>
                <td>Q3. Extends to Value Chain</td>
                {PRINCIPLES.map((p) => (
                  <td key={p} className="text-center font-mono text-xs">{policies.some((pol) => pol.principles[p] && pol.valueChainExt) ? "Yes" : "No"}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <div className="mt-3 border-l-2 border-[#059669] bg-[#F4F6F8] p-3 text-xs">
            <strong>Q7. Director&apos;s Statement:</strong> {entity.directorStatement || "—"}
            <div className="mt-1 text-[#475569]">
              <strong>Q8. Board Committee:</strong> {entity.boardCommitteeName || "—"} · Review: {entity.reviewFrequency} · External Eval: {entity.externalEvaluation ? "Yes" : "No"}
            </div>
          </div>
        </section>

        {/* Section C: Principle-Wise Performance (P1-P9) */}
        <section className="print-break">
          <h3 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
            Section C: Principle-Wise Performance Disclosures (P1–P9 Essential &amp; Core)
          </h3>
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Disclosure Indicator</th>
                <th className="text-right">CY ({cyPeriod.fyLabel})</th>
                <th className="text-right">PY ({pyPeriod.fyLabel})</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="font-mono text-xs">P1 E-Q1</td><td>NGRBC Training (BoD / KMP / Emp / Worker %)</td><td className="font-mono-num text-right">{cyPeriod.trainingLog.ngrbcBodPct} / {cyPeriod.trainingLog.ngrbcKmpPct} / {cyPeriod.trainingLog.ngrbcEmpPct} / {cyPeriod.trainingLog.ngrbcWorkerPct}%</td><td className="font-mono-num text-right">{pyPeriod.trainingLog.ngrbcEmpPct}% Emp</td></tr>
              <tr><td className="font-mono text-xs">P1 E-Q8 (Core)</td><td>Days Payable Outstanding (DPO)</td><td className="font-mono-num text-right">{fmt(cy.dpoDays, 1)} days (P{Math.round(cy.dpoDays)}D)</td><td className="font-mono-num text-right">{py ? fmt(py.dpoDays, 1) : "—"} days</td></tr>
              <tr><td className="font-mono text-xs">P1 E-Q9 (Core)</td><td>RPT Purchases / Trading House / Dealer %</td><td className="font-mono-num text-right">{fmt(cy.rptPurchasePct)}% / {fmt(cy.tradingHousePct)}% / {fmt(cy.dealerPct)}%</td><td className="font-mono-num text-right">{py ? fmt(py.rptPurchasePct) : "—"}% RPT</td></tr>
              <tr><td className="font-mono text-xs">P2 E-Q1</td><td>ESG R&amp;D / CapEx %</td><td className="font-mono-num text-right">{cyPeriod.financials.esgRdPct}% / {cyPeriod.financials.esgCapexPct}%</td><td className="font-mono-num text-right">{pyPeriod.financials.esgRdPct}% / {pyPeriod.financials.esgCapexPct}%</td></tr>
              <tr><td className="font-mono text-xs">P3 E-Q1c (Core)</td><td>Audited Well-being Spend (% Rev)</td><td className="font-mono-num text-right">{fmt(cy.wellbeingSpendPct)}%</td><td className="font-mono-num text-right">{py ? fmt(py.wellbeingSpendPct) : "—"}%</td></tr>
              <tr><td className="font-mono text-xs">P3 E-Q11 (Core)</td><td>LTIFR (Combined Perm + Contract)</td><td className="font-mono-num text-right">{fmt(cy.ltifr)} / 1M hrs</td><td className="font-mono-num text-right">{py ? fmt(py.ltifr) : "—"} / 1M hrs</td></tr>
              <tr><td className="font-mono text-xs">P5 E-Q3b (Core)</td><td>Female Gross Wages %</td><td className="font-mono-num text-right">{fmt(cy.femaleWagePct)}%</td><td className="font-mono-num text-right">{py ? fmt(py.femaleWagePct) : "—"}%</td></tr>
              <tr><td className="font-mono text-xs">P5 E-Q7 (Core)</td><td>POSH Reported / Upheld</td><td className="font-mono-num text-right">{cy.poshReported} / {cy.poshUpheld}</td><td className="font-mono-num text-right">{py ? `${py.poshReported} / ${py.poshUpheld}` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P6 E-Q1 (Core)</td><td>Energy Consumed (GJ) / % Renewable</td><td className="font-mono-num text-right">{fmt(cy.totalEnergyGj)} GJ ({fmt(cy.renewablePct)}%)</td><td className="font-mono-num text-right">{py ? `${fmt(py.totalEnergyGj)} GJ` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P6 E-Q3 (Core)</td><td>Water Consumption (Withdrawal − Discharge)</td><td className="font-mono-num text-right">{fmt(cy.waterConsumptionKl, 0)} KL</td><td className="font-mono-num text-right">{py ? `${fmt(py.waterConsumptionKl, 0)} KL` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P6 E-Q6</td><td>Air Emissions (NOx / SOx / PM in MT)</td><td className="font-mono-num text-right">{cyPeriod.waterAirLog.noxMt} / {cyPeriod.waterAirLog.soxMt} / {cyPeriod.waterAirLog.pmMt}</td><td className="font-mono-num text-right">{pyPeriod.waterAirLog.noxMt} / {pyPeriod.waterAirLog.soxMt} / {pyPeriod.waterAirLog.pmMt}</td></tr>
              <tr><td className="font-mono text-xs">P6 E-Q7 (Core)</td><td>Total GHG Scope 1 + Scope 2 (tCO₂e)</td><td className="font-mono-num text-right">{fmt(cy.totalGhgTco2e)} tCO₂e</td><td className="font-mono-num text-right">{py ? `${fmt(py.totalGhgTco2e)} tCO₂e` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P6 E-Q9 (Core)</td><td>Waste Generated (MT) / Recovery %</td><td className="font-mono-num text-right">{fmt(cy.totalWasteMt)} MT ({fmt(cy.wasteRecoveryPct)}%)</td><td className="font-mono-num text-right">{py ? `${fmt(py.totalWasteMt)} MT` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P8 E-Q4 (Core)</td><td>MSME Sourcing % / Domestic %</td><td className="font-mono-num text-right">{fmt(cy.msmePct)}% / {fmt(cy.domesticPct)}%</td><td className="font-mono-num text-right">{py ? `${fmt(py.msmePct)}%` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P8 E-Q5 (Core)</td><td>Smaller-Town (Non-Metro) Wages %</td><td className="font-mono-num text-right">{fmt(cy.smallerTownWagePct)}%</td><td className="font-mono-num text-right">{py ? `${fmt(py.smallerTownWagePct)}%` : "—"}</td></tr>
              <tr><td className="font-mono text-xs">P9 E-Q7 (Core)</td><td>CERT-In Incidents / Customer PII Breach %</td><td className="font-mono-num text-right">{cy.certInCount} / {fmt(cy.customerPiiBreachPct)}%</td><td className="font-mono-num text-right">{py ? `${py.certInCount} / ${fmt(py.customerPiiBreachPct)}%` : "—"}</td></tr>
            </tbody>
          </table>
        </section>

        {/* Conditionally Skipped / Not Applicable Rationales */}
        <section className="break-inside-avoid border-t border-[#CBD5E1] pt-4">
          <h4 className="font-display mb-2 text-sm font-bold text-[#0F172A]">
            Non-Applicable Disclosures &amp; Explicit Scoping Rationales
          </h4>
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Disclosure</th>
                <th>Status</th>
                <th>Rationale</th>
              </tr>
            </thead>
            <tbody>
              {conditionalSkips.map((sk) => (
                <tr key={sk.disclosure}>
                  <td className="font-medium text-[#0F172A]">{sk.disclosure}</td>
                  <td className="font-mono text-[11px]">{sk.status === "SKIPPED" ? "Not Applicable" : "Active"}</td>
                  <td className="text-xs text-[#475569]">{sk.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* XBRL Pre-Flight Status Footer (hidden on print) */}
        <div className="no-print border-t border-[#CBD5E1] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold">
              {xbrl.isFilingReady ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  <span className="text-[#045940]">XBRL Pre-Flight PASS ({xbrl.taxonomyVersion})</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-red-700">XBRL Pre-Flight FAIL — fill CIN/ISIN in Cluster 01</span>
                </>
              )}
            </span>
            <span className="font-mono text-[11px] text-[#475569]">
              Absolute INR · Decimal % · ISO 8601 DPO · ISIN Scheme
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
