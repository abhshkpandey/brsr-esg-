"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { CLUSTERS_META, EMISSION_FACTORS, mapPinToRbiTier } from "@/lib/constants";
import type { PeriodData } from "@/lib/workspace-store";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Upload,
  Download,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from "lucide-react";

const PRINCIPLES = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9"] as const;

export default function IntakePage() {
  const { workspace, derived, updateWorkspace, roleMeta, isReadOnly } = useApp();
  const [selectedCluster, setSelectedCluster] = useState<number>(1);
  const [showAll, setShowAll] = useState(true);
  const [editYear, setEditYear] = useState<"cy" | "py">("cy");
  const [toast, setToast] = useState<string | null>(null);

  // Sync URL ?cluster=N if passed
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = Number(params.get("cluster"));
    if (c >= 1 && c <= 15) setSelectedCluster(c);
  }, []);

  const periodKey = editYear === "cy" ? "cyPeriod" : "pyPeriod";
  const period = workspace[periodKey];
  const isPeriodLocked = isReadOnly || (editYear === "py" && workspace.entity.pyLocked);

  const setPeriod = (fn: (p: PeriodData) => PeriodData) => {
    if (isPeriodLocked) return;
    updateWorkspace((ws) => ({
      ...ws,
      [periodKey]: fn(ws[periodKey]),
    }));
  };

  const setEntity = (patch: Partial<typeof workspace.entity>) => {
    if (isReadOnly) return;
    updateWorkspace((ws) => ({ ...ws, entity: { ...ws.entity, ...patch } }));
  };

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3500);
  };

  // CSV Sample Template & Parser for Cluster 03 (Vendor Ledger)
  const downloadVendorCsvTemplate = () => {
    const csv = [
      "vendorName,category,spendCr,isMsme,isDomestic,isSustainable,isTradingHouse,isDealer,isRpt",
      "Example MSME Tooling,Raw Material,42.5,true,true,true,false,false,false",
      "Example Trading Corp,Trading House,85.0,false,true,false,true,false,false",
      "Example OEM Dealer,Dealer,120.0,false,true,false,false,true,false",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BRSR_Cluster03_Vendor_Template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVendorCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const rows = lines.slice(1).map((line, i) => {
        const cols = line.split(",").map((c) => c.trim());
        const bool = (s?: string) => s?.toLowerCase() === "true" || s === "1" || s?.toLowerCase() === "yes";
        return {
          id: `csv-v-${Date.now()}-${i}`,
          vendorName: cols[0] || `Vendor ${i + 1}`,
          category: cols[1] || "Raw Material",
          spendCr: Number(cols[2]) || 0,
          isMsme: bool(cols[3]),
          isDomestic: cols[4] === undefined ? true : bool(cols[4]),
          isSustainable: bool(cols[5]),
          isTradingHouse: bool(cols[6]),
          isDealer: bool(cols[7]),
          isRpt: bool(cols[8]),
          isTopTenTrading: bool(cols[6]),
          isTopTenDealer: bool(cols[7]),
        };
      });
      if (rows.length > 0) {
        setPeriod((p) => ({ ...p, vendors: [...p.vendors, ...rows] }));
        notify(`Imported ${rows.length} vendor rows from CSV into ${period.fyLabel}.`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const visibleClusters = showAll
    ? CLUSTERS_META
    : CLUSTERS_META.filter((c) => roleMeta.assignedClusters.includes(c.no));

  const activeMeta = CLUSTERS_META.find((c) => c.no === selectedCluster) ?? CLUSTERS_META[0];
  const progressMap = derived.progress;
  const doneCount = Object.values(progressMap).filter((p) => p.status === "Done").length;

  // Inline Zod-style validation checks
  const cinInvalid =
    workspace.entity.cin.length > 0 &&
    !/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(workspace.entity.cin);
  const isinInvalid =
    workspace.entity.isin.length > 0 && !/^INE[A-Z0-9]{9}$/.test(workspace.entity.isin);
  const femaleWagesExceed =
    period.payrollRows.femaleGrossWagesCr > period.payrollRows.totalGrossWagesCr &&
    period.payrollRows.totalGrossWagesCr > 0;

  // Live computed metrics for preview banner
  const activeMetrics = editYear === "cy" ? derived.computed.cy : derived.computed.py ?? derived.computed.cy;
  const fmt = (n: number, d = 2) =>
    Number.isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }) : "0.00";

  const numInput = (
    label: string,
    value: number,
    onChange: (val: number) => void,
    step = "any",
    unit?: string
  ) => (
    <label className="block text-xs">
      <span className="flex items-center justify-between font-mono text-[10px] uppercase text-[#475569]">
        <span>{label}</span>
        {unit && <span className="text-[#045940]">{unit}</span>}
      </span>
      <input
        type="number"
        step={step}
        disabled={isPeriodLocked}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none disabled:bg-[#F4F6F8]"
      />
    </label>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#0F172A] pb-4">
        <div>
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
            Step 3 · Interactive Wizard ({doneCount}/15 Clusters Complete) · Auto-Saves Locally
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
            15-Cluster Raw Data Intake Forms
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Every edit instantly updates the 9 BRSR Core KPIs, anomaly flags, XBRL XML, and downloadable SEBI BRSR PDF/DOCX report.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* CY / PY Toggle */}
          <div className="inline-flex border border-[#0F172A] text-xs">
            <button
              type="button"
              onClick={() => setEditYear("cy")}
              className={`px-3 py-1.5 font-mono text-[11px] font-medium ${
                editYear === "cy" ? "bg-[#059669] text-white" : "bg-white text-[#0F172A]"
              }`}
            >
              CY ({workspace.cyPeriod.fyLabel})
            </button>
            <button
              type="button"
              onClick={() => setEditYear("py")}
              className={`border-l border-[#0F172A] px-3 py-1.5 font-mono text-[11px] font-medium ${
                editYear === "py" ? "bg-[#1E40AF] text-white" : "bg-white text-[#0F172A]"
              }`}
            >
              PY ({workspace.pyPeriod.fyLabel})
            </button>
          </div>

          <label className="flex items-center gap-1.5 border border-[#CBD5E1] bg-[#F4F6F8] px-2.5 py-1.5 text-xs">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            All 15
          </label>

          <Link
            href="/report-preview"
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E293B]"
          >
            <FileText className="h-3.5 w-3.5" /> Preview &amp; Export Report
          </Link>
        </div>
      </div>

      {toast && (
        <div className="border-l-2 border-[#059669] bg-[#ECFDF5] px-4 py-2 text-xs font-medium text-[#045940]">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Cluster Jump + Progress Badges */}
        <aside className="space-y-1 lg:col-span-3">
          {visibleClusters.map((c) => {
            const active = c.no === selectedCluster;
            const prog = progressMap[c.no] ?? { pct: 0, status: "Empty" };
            return (
              <button
                key={c.no}
                type="button"
                onClick={() => setSelectedCluster(c.no)}
                className={`flex w-full items-center justify-between gap-2 border-l-2 px-3 py-2 text-left transition-colors ${
                  active
                    ? "border-[#059669] bg-[#ECFDF5]"
                    : "border-transparent bg-[#F4F6F8] hover:border-[#CBD5E1] hover:bg-white"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-semibold text-[#045940]">
                    {c.code} · {c.ownerLabel}
                  </div>
                  <div className="truncate text-xs font-medium text-[#0F172A]">{c.title}</div>
                </div>
                <span
                  className={`shrink-0 border px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                    prog.status === "Done"
                      ? "border-[#059669] bg-white text-[#045940]"
                      : prog.status === "Partial"
                        ? "border-amber-600 bg-amber-50 text-amber-800"
                        : "border-[#CBD5E1] bg-white text-[#475569]"
                  }`}
                >
                  {prog.pct}%
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main Interactive Editor Panel */}
        <section className="flex flex-col border border-[#CBD5E1] bg-white p-5 lg:col-span-9">
          {/* Cluster Title + Live KPI Strip */}
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#CBD5E1] pb-3">
            <div>
              <div className="font-mono text-[11px] font-semibold text-[#045940]">
                {activeMeta.code} · {period.fyLabel} · Native Units: {activeMeta.nativeUnits}
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">{activeMeta.title}</h2>
              <p className="mt-0.5 text-xs text-[#475569]">Populates: {activeMeta.populates}</p>
            </div>
            {isPeriodLocked && (
              <span className="inline-flex items-center gap-1 border border-[#1E40AF] bg-[#EFF6FF] px-2 py-1 font-mono text-[10px] text-[#1E40AF]">
                <Lock className="h-3 w-3" /> {editYear === "py" ? "PY LOCKED (toggle in C01)" : "READ-ONLY"}
              </span>
            )}
          </div>

          {/* Cluster Content */}
          <div className="flex-1 space-y-5">
            {/* ==================== CLUSTER 01: ENTITY & SITE MASTER ==================== */}
            {selectedCluster === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block text-xs sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Legal Entity Name</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.legalName}
                      onChange={(e) => setEntity({ legalName: e.target.value })}
                      placeholder="e.g. Bharat Precision Industries Ltd."
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Year of Incorporation</span>
                    <input
                      type="number"
                      disabled={isReadOnly}
                      value={workspace.entity.yearOfIncorporation}
                      onChange={(e) => setEntity({ yearOfIncorporation: Number(e.target.value) })}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">CIN</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.cin}
                      onChange={(e) => setEntity({ cin: e.target.value.toUpperCase() })}
                      placeholder="L29301MH1994PLC081245"
                      className={`mt-1 w-full border px-2.5 py-1.5 font-mono text-xs ${cinInvalid ? "border-red-600 bg-red-50" : "border-[#CBD5E1]"}`}
                    />
                    {cinInvalid && <span className="text-[10px] text-red-700">Invalid Indian CIN format</span>}
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">ISIN (XBRL Context ID)</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.isin}
                      onChange={(e) => setEntity({ isin: e.target.value.toUpperCase() })}
                      placeholder="INE482A01020"
                      className={`mt-1 w-full border px-2.5 py-1.5 font-mono text-xs ${isinInvalid ? "border-red-600 bg-red-50" : "border-[#CBD5E1]"}`}
                    />
                    {isinInvalid && <span className="text-[10px] text-red-700">Must start with INE + 9 chars</span>}
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Reporting Boundary</span>
                    <select
                      disabled={isReadOnly}
                      value={workspace.entity.reportingBoundary}
                      onChange={(e) => setEntity({ reportingBoundary: e.target.value as "Standalone" | "Consolidated" })}
                      className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="Standalone">Standalone</option>
                      <option value="Consolidated">Consolidated</option>
                    </select>
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">BSE Scrip Code</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.scripCode}
                      onChange={(e) => setEntity({ scripCode: e.target.value })}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">NSE Symbol</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.nseSymbol}
                      onChange={(e) => setEntity({ nseSymbol: e.target.value.toUpperCase() })}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">MSEI Symbol</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.mseiSymbol}
                      onChange={(e) => setEntity({ mseiSymbol: e.target.value.toUpperCase() })}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-4 border border-[#CBD5E1] bg-[#F4F6F8] p-3 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={workspace.entity.isItBfsi}
                      onChange={(e) =>
                        setEntity({ isItBfsi: e.target.checked, isManufacturing: !e.target.checked })
                      }
                    />
                    Pure IT / BFSI Entity (auto-skips PAT, ZLD, Mfg Waste)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={workspace.entity.csrApplicable}
                      onChange={(e) => setEntity({ csrApplicable: e.target.checked })}
                    />
                    CSR u/s 135 Applicable
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      disabled={isReadOnly}
                      checked={workspace.entity.pyLocked}
                      onChange={(e) => setEntity({ pyLocked: e.target.checked })}
                    />
                    Lock Prior-Year ({workspace.pyPeriod.fyLabel})
                  </label>
                </div>

                {/* Dynamic Sites Table */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">
                      Operating Sites ({workspace.entity.sites.length})
                    </h3>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() =>
                          setEntity({
                            sites: [
                              ...workspace.entity.sites,
                              {
                                id: `site-${Date.now()}`,
                                name: "",
                                siteType: "Plant",
                                state: "Maharashtra",
                                country: "India",
                                pinCode: "411001",
                                rbiTownTier: "Metro",
                                waterStressed: false,
                                ecoSensitive: false,
                                zldImplemented: false,
                                patDesignated: false,
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white"
                      >
                        <Plus className="h-3 w-3" /> Add Site Row
                      </button>
                    )}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="brsr-table">
                      <thead>
                        <tr>
                          <th>Site Name</th>
                          <th>Type</th>
                          <th>State</th>
                          <th>PIN</th>
                          <th>Water-Stressed</th>
                          <th>Eco-Sens.</th>
                          <th>PAT</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {workspace.entity.sites.map((s, idx) => (
                          <tr key={s.id}>
                            <td>
                              <input
                                value={s.name}
                                placeholder="Plant / Office"
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, name: e.target.value };
                                  setEntity({ sites: next });
                                }}
                                className="w-36 border border-[#CBD5E1] px-1.5 py-1 text-xs"
                              />
                            </td>
                            <td>
                              <select
                                value={s.siteType}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, siteType: e.target.value };
                                  setEntity({ sites: next });
                                }}
                                className="border border-[#CBD5E1] bg-white px-1 py-1 text-xs"
                              >
                                <option>Plant</option>
                                <option>Office</option>
                                <option>Warehouse</option>
                              </select>
                            </td>
                            <td>
                              <input
                                value={s.state}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, state: e.target.value };
                                  setEntity({ sites: next });
                                }}
                                className="w-24 border border-[#CBD5E1] px-1.5 py-1 text-xs"
                              />
                            </td>
                            <td>
                              <input
                                value={s.pinCode}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = {
                                    ...s,
                                    pinCode: e.target.value,
                                    rbiTownTier: mapPinToRbiTier(e.target.value),
                                  };
                                  setEntity({ sites: next });
                                }}
                                className="w-20 border border-[#CBD5E1] px-1.5 py-1 font-mono text-xs"
                              />
                            </td>
                            <td className="text-center">
                              <input
                                type="checkbox"
                                checked={s.waterStressed}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, waterStressed: e.target.checked };
                                  setEntity({ sites: next });
                                }}
                              />
                            </td>
                            <td className="text-center">
                              <input
                                type="checkbox"
                                checked={s.ecoSensitive}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, ecoSensitive: e.target.checked };
                                  setEntity({ sites: next });
                                }}
                              />
                            </td>
                            <td className="text-center">
                              <input
                                type="checkbox"
                                checked={s.patDesignated}
                                onChange={(e) => {
                                  const next = [...workspace.entity.sites];
                                  next[idx] = { ...s, patDesignated: e.target.checked };
                                  setEntity({ sites: next });
                                }}
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() =>
                                  setEntity({
                                    sites: workspace.entity.sites.filter((x) => x.id !== s.id),
                                  })
                                }
                                className="text-[#475569] hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {workspace.entity.sites.length === 0 && (
                          <tr>
                            <td colSpan={8} className="text-xs text-[#475569]">
                              No sites added yet. Click &ldquo;Add Site Row&rdquo; above.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 02: AUDITED FINANCIALS ==================== */}
            {selectedCluster === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numInput("Revenue from Operations", period.financials.revenueCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, revenueCr: v } })), "0.01", "INR Cr")}
                  {numInput("Total Purchases / COGS", period.financials.totalPurchasesCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, totalPurchasesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Accounts Payable", period.financials.accountsPayableCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, accountsPayableCr: v } })), "0.01", "INR Cr")}
                  {numInput("Net Worth", period.financials.netWorthCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, netWorthCr: v } })), "0.01", "INR Cr")}
                  {numInput("Paid-up Capital", period.financials.paidUpCapitalCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, paidUpCapitalCr: v } })), "0.01", "INR Cr")}
                  {numInput("CSR Spend (u/s 135)", period.financials.csrSpendCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, csrSpendCr: v } })), "0.01", "INR Cr")}
                  {numInput("ESG R&D %", period.financials.esgRdPct, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, esgRdPct: v } })), "0.1", "%")}
                  {numInput("ESG CapEx %", period.financials.esgCapexPct, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, esgCapexPct: v } })), "0.1", "%")}
                  {numInput("Exports % of Turnover", period.financials.exportPctOfTurnover, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, exportPctOfTurnover: v } })), "0.1", "%")}
                  {numInput("RPT Purchases", period.financials.rptPurchasesCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, rptPurchasesCr: v } })), "0.01", "INR Cr")}
                  {numInput("RPT Sales", period.financials.rptSalesCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, rptSalesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Total Loans / RPT Loans", period.financials.totalLoansCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, totalLoansCr: v } })), "0.01", "INR Cr")}
                  {numInput("RPT Loans", period.financials.rptLoansCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, rptLoansCr: v } })), "0.01", "INR Cr")}
                  {numInput("Total Investments", period.financials.totalInvestmentsCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, totalInvestmentsCr: v } })), "0.01", "INR Cr")}
                  {numInput("RPT Investments", period.financials.rptInvestmentsCr, (v) => setPeriod((p) => ({ ...p, financials: { ...p.financials, rptInvestmentsCr: v } })), "0.01", "INR Cr")}
                </div>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → DPO: <strong>{fmt(activeMetrics.dpoDays, 1)} days</strong> (XBRL: P{Math.round(activeMetrics.dpoDays)}D) · RPT Purchases Share: <strong>{fmt(activeMetrics.rptPurchasePct)}%</strong> · XBRL Revenue Int: <strong>{Math.round(period.financials.revenueCr * 10_000_000)}</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 03: VENDOR & CUSTOMER LEDGER ==================== */}
            {selectedCluster === 3 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border border-[#CBD5E1] bg-[#F4F6F8] p-3 text-xs">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={downloadVendorCsvTemplate}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[#0F172A] bg-white px-2.5 py-1 font-medium text-[#0F172A]"
                    >
                      <Download className="h-3 w-3" /> Sample CSV Template
                    </button>
                    {!isPeriodLocked && (
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-[#2563EB] px-2.5 py-1 font-medium text-white">
                        <Upload className="h-3 w-3" /> Upload Vendor CSV
                        <input type="file" accept=".csv" className="hidden" onChange={handleVendorCsvUpload} />
                      </label>
                    )}
                  </div>
                  {!isPeriodLocked && (
                    <button
                      type="button"
                      onClick={() =>
                        setPeriod((p) => ({
                          ...p,
                          vendors: [
                            ...p.vendors,
                            {
                              id: `v-${Date.now()}`,
                              vendorName: "",
                              category: "Raw Material",
                              spendCr: 0,
                              isMsme: false,
                              isDomestic: true,
                              isSustainable: false,
                              isTradingHouse: false,
                              isDealer: false,
                              isRpt: false,
                              isTopTenTrading: false,
                              isTopTenDealer: false,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-2.5 py-1 font-medium text-white"
                    >
                      <Plus className="h-3 w-3" /> Add Vendor Row
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="brsr-table">
                    <thead>
                      <tr>
                        <th>Vendor / Dealer Name</th>
                        <th>Type</th>
                        <th>Spend (Cr)</th>
                        <th>MSME</th>
                        <th>IN</th>
                        <th>Sust.</th>
                        <th>Trading</th>
                        <th>Dealer</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {period.vendors.map((v, idx) => (
                        <tr key={v.id}>
                          <td>
                            <input
                              value={v.vendorName}
                              disabled={isPeriodLocked}
                              onChange={(e) => {
                                const next = [...period.vendors];
                                next[idx] = { ...v, vendorName: e.target.value };
                                setPeriod((p) => ({ ...p, vendors: next }));
                              }}
                              className="w-40 border border-[#CBD5E1] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td>
                            <select
                              value={v.category}
                              disabled={isPeriodLocked}
                              onChange={(e) => {
                                const next = [...period.vendors];
                                next[idx] = { ...v, category: e.target.value };
                                setPeriod((p) => ({ ...p, vendors: next }));
                              }}
                              className="border border-[#CBD5E1] bg-white px-1 py-1 text-xs"
                            >
                              <option>Raw Material</option>
                              <option>Services</option>
                              <option>Trading House</option>
                              <option>Dealer</option>
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              step="0.1"
                              disabled={isPeriodLocked}
                              value={v.spendCr}
                              onChange={(e) => {
                                const next = [...period.vendors];
                                next[idx] = { ...v, spendCr: Number(e.target.value) };
                                setPeriod((p) => ({ ...p, vendors: next }));
                              }}
                              className="w-20 border border-[#CBD5E1] px-1.5 py-1 font-mono text-xs"
                            />
                          </td>
                          {(["isMsme", "isDomestic", "isSustainable", "isTradingHouse", "isDealer"] as const).map((flag) => (
                            <td key={flag} className="text-center">
                              <input
                                type="checkbox"
                                disabled={isPeriodLocked}
                                checked={v[flag]}
                                onChange={(e) => {
                                  const next = [...period.vendors];
                                  next[idx] = { ...v, [flag]: e.target.checked };
                                  setPeriod((p) => ({ ...p, vendors: next }));
                                }}
                              />
                            </td>
                          ))}
                          <td>
                            <button
                              type="button"
                              disabled={isPeriodLocked}
                              onClick={() =>
                                setPeriod((p) => ({
                                  ...p,
                                  vendors: p.vendors.filter((x) => x.id !== v.id),
                                }))
                              }
                              className="text-[#475569] hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → MSME Sourcing: <strong>{fmt(activeMetrics.msmePct)}%</strong> · Domestic: <strong>{fmt(activeMetrics.domesticPct)}%</strong> · Trading House: <strong>{fmt(activeMetrics.tradingHousePct)}%</strong> · Dealer Sales: <strong>{fmt(activeMetrics.dealerPct)}%</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 04: IMF PPP & PHYSICAL OUTPUT ==================== */}
            {selectedCluster === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {numInput(
                    "Shared IMF PPP Rate (CY & PY)",
                    workspace.cyPeriod.operationalOutput.imfPppRate,
                    (v) =>
                      updateWorkspace((ws) => ({
                        ...ws,
                        cyPeriod: { ...ws.cyPeriod, operationalOutput: { ...ws.cyPeriod.operationalOutput, imfPppRate: v } },
                        pyPeriod: { ...ws.pyPeriod, operationalOutput: { ...ws.pyPeriod.operationalOutput, imfPppRate: v } },
                      })),
                    "0.01",
                    "INR/Intl$"
                  )}
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Output Metric</span>
                    <select
                      disabled={isPeriodLocked}
                      value={period.operationalOutput.outputMetric}
                      onChange={(e) =>
                        setPeriod((p) => ({
                          ...p,
                          operationalOutput: {
                            ...p.operationalOutput,
                            outputMetric: e.target.value as "MT" | "Units" | "FTE",
                          },
                        }))
                      }
                      className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="MT">MT (Manufacturing)</option>
                      <option value="Units">Units</option>
                      <option value="FTE">FTE (Services per ISF)</option>
                    </select>
                  </label>
                  {numInput(
                    `Physical Output (${period.operationalOutput.outputMetric})`,
                    period.operationalOutput.physicalOutput,
                    (v) =>
                      setPeriod((p) => ({
                        ...p,
                        operationalOutput: { ...p.operationalOutput, physicalOutput: v },
                      })),
                    "1"
                  )}
                </div>
                <p className="border-l-2 border-[#2563EB] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E40AF]">
                  Per the ISF Industry Standards Note, changing the IMF PPP rate applies identically to both CY and PY to preserve apples-to-apples intensity comparisons across GHG, Water, Energy, and Waste.
                </p>
              </div>
            )}

            {/* ==================== CLUSTER 05: WORKFORCE ROSTER ==================== */}
            {selectedCluster === 5 && (
              <div className="space-y-4">
                <table className="brsr-table">
                  <thead>
                    <tr>
                      <th>Workforce Cohort</th>
                      <th>Male</th>
                      <th>Female</th>
                      <th>Diff. Abled (M)</th>
                      <th>Diff. Abled (F)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Permanent Employees", "permEmpMale", "permEmpFemale", "diffAbledEmpMale", "diffAbledEmpFemale"],
                      ["Other-than-Perm Employees", "otherEmpMale", "otherEmpFemale", null, null],
                      ["Permanent Workers", "permWorkerMale", "permWorkerFemale", "diffAbledWorkerMale", "diffAbledWorkerFemale"],
                      ["Contract / Other Workers", "otherWorkerMale", "otherWorkerFemale", null, null],
                    ].map(([label, mKey, fKey, dmKey, dfKey]) => (
                      <tr key={label as string}>
                        <td className="font-medium text-[#0F172A]">{label}</td>
                        <td>
                          <input
                            type="number"
                            disabled={isPeriodLocked}
                            value={period.workforceRows[mKey as keyof typeof period.workforceRows] as number}
                            onChange={(e) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, [mKey as string]: Number(e.target.value) } }))}
                            className="w-24 border border-[#CBD5E1] px-2 py-1 font-mono text-xs"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            disabled={isPeriodLocked}
                            value={period.workforceRows[fKey as keyof typeof period.workforceRows] as number}
                            onChange={(e) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, [fKey as string]: Number(e.target.value) } }))}
                            className="w-24 border border-[#CBD5E1] px-2 py-1 font-mono text-xs"
                          />
                        </td>
                        <td>
                          {dmKey ? (
                            <input
                              type="number"
                              disabled={isPeriodLocked}
                              value={period.workforceRows[dmKey as keyof typeof period.workforceRows] as number}
                              onChange={(e) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, [dmKey as string]: Number(e.target.value) } }))}
                              className="w-20 border border-[#CBD5E1] px-2 py-1 font-mono text-xs"
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          {dfKey ? (
                            <input
                              type="number"
                              disabled={isPeriodLocked}
                              value={period.workforceRows[dfKey as keyof typeof period.workforceRows] as number}
                              onChange={(e) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, [dfKey as string]: Number(e.target.value) } }))}
                              className="w-20 border border-[#CBD5E1] px-2 py-1 font-mono text-xs"
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {numInput("BoD Total", period.workforceRows.bodTotal, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, bodTotal: v } })), "1")}
                  {numInput("BoD Female", period.workforceRows.bodFemale, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, bodFemale: v } })), "1")}
                  {numInput("KMP Total", period.workforceRows.kmpTotal, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, kmpTotal: v } })), "1")}
                  {numInput("KMP Female", period.workforceRows.kmpFemale, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, kmpFemale: v } })), "1")}
                  {numInput("Turnover Emp %", period.workforceRows.turnoverPermEmpPct, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, turnoverPermEmpPct: v } })), "0.1", "%")}
                  {numInput("Turnover Worker %", period.workforceRows.turnoverPermWorkerPct, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, turnoverPermWorkerPct: v } })), "0.1", "%")}
                  {numInput("Parental Return %", period.workforceRows.parentalReturnRatePct, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, parentalReturnRatePct: v } })), "0.1", "%")}
                  {numInput("Union Worker %", period.workforceRows.unionMemberPermWorkerPct, (v) => setPeriod((p) => ({ ...p, workforceRows: { ...p.workforceRows, unionMemberPermWorkerPct: v } })), "0.1", "%")}
                </div>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Total Workforce: <strong>{activeMetrics.totalWorkforce}</strong> · Female Workforce: <strong>{fmt(activeMetrics.femaleWorkforcePct, 1)}%</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 06: PAYROLL & WELLBEING ==================== */}
            {selectedCluster === 6 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numInput("Total Gross Wages", period.payrollRows.totalGrossWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, totalGrossWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Female Gross Wages", period.payrollRows.femaleGrossWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, femaleGrossWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Audited Well-being Spend", period.payrollRows.auditedWellbeingSpendCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, auditedWellbeingSpendCr: v } })), "0.01", "INR Cr")}
                  {numInput("Rural Tier Wages", period.payrollRows.ruralWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, ruralWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Semi-Urban Wages", period.payrollRows.semiUrbanWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, semiUrbanWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Urban Tier Wages", period.payrollRows.urbanWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, urbanWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Metro Tier Wages", period.payrollRows.metroWagesCr, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, metroWagesCr: v } })), "0.01", "INR Cr")}
                  {numInput("Min Wage Compliance", period.payrollRows.minWageCompliantPct, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, minWageCompliantPct: v } })), "0.1", "%")}
                  {numInput("PF / ESI / Gratuity Deposited", period.payrollRows.pfDepositedPct, (v) => setPeriod((p) => ({ ...p, payrollRows: { ...p.payrollRows, pfDepositedPct: v } })), "0.1", "%")}
                </div>
                {femaleWagesExceed && (
                  <div className="flex items-center gap-2 border-l-2 border-red-600 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                    <AlertTriangle className="h-4 w-4" /> Validation error: Female gross wages exceed total gross wages.
                  </div>
                )}
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Female Wage %: <strong>{fmt(activeMetrics.femaleWagePct)}%</strong> · Well-being Spend % Rev: <strong>{fmt(activeMetrics.wellbeingSpendPct)}%</strong> · Smaller-Town Wage %: <strong>{fmt(activeMetrics.smallerTownWagePct)}%</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 07: ENERGY & FUEL LOG ==================== */}
            {selectedCluster === 7 && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  {!isPeriodLocked && (
                    <button
                      type="button"
                      onClick={() => {
                        const ef = EMISSION_FACTORS["Grid Electricity"];
                        setPeriod((p) => ({
                          ...p,
                          energyLogs: [
                            ...p.energyLogs,
                            {
                              id: `en-${Date.now()}`,
                              siteName: workspace.entity.sites[0]?.name || "Main Plant",
                              sourceType: "Grid Electricity",
                              isRenewable: ef.isRenewable,
                              isElectricity: ef.isElectricity,
                              isSelfGenerated: false,
                              quantity: 0,
                              unit: ef.unit,
                              gjFactor: ef.gjFactor,
                              emissionFactor: ef.efPerUnit,
                              efSource: ef.source,
                              co2CaptureTonnes: 0,
                              processFugitiveT: 0,
                              billRef: "",
                            },
                          ],
                        }));
                      }}
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-2.5 py-1 text-xs font-medium text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Energy / Fuel Row
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="brsr-table">
                    <thead>
                      <tr>
                        <th>Site</th>
                        <th>Source</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                        <th>Captive Self-Gen</th>
                        <th className="text-right">GJ</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {period.energyLogs.map((l, idx) => (
                        <tr key={l.id}>
                          <td>
                            <input
                              disabled={isPeriodLocked}
                              value={l.siteName}
                              onChange={(e) => {
                                const next = [...period.energyLogs];
                                next[idx] = { ...l, siteName: e.target.value };
                                setPeriod((p) => ({ ...p, energyLogs: next }));
                              }}
                              className="w-32 border border-[#CBD5E1] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td>
                            <select
                              disabled={isPeriodLocked}
                              value={l.sourceType}
                              onChange={(e) => {
                                const src = e.target.value;
                                const ef = EMISSION_FACTORS[src] ?? EMISSION_FACTORS["Diesel"];
                                const next = [...period.energyLogs];
                                next[idx] = {
                                  ...l,
                                  sourceType: src,
                                  unit: ef.unit,
                                  gjFactor: ef.gjFactor,
                                  emissionFactor: ef.efPerUnit,
                                  isRenewable: ef.isRenewable,
                                  isElectricity: ef.isElectricity,
                                  efSource: ef.source,
                                };
                                setPeriod((p) => ({ ...p, energyLogs: next }));
                              }}
                              className="border border-[#CBD5E1] bg-white px-1 py-1 text-xs"
                            >
                              {Object.keys(EMISSION_FACTORS).map((src) => (
                                <option key={src}>{src}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              disabled={isPeriodLocked}
                              value={l.quantity}
                              onChange={(e) => {
                                const next = [...period.energyLogs];
                                next[idx] = { ...l, quantity: Number(e.target.value) };
                                setPeriod((p) => ({ ...p, energyLogs: next }));
                              }}
                              className="w-28 border border-[#CBD5E1] px-1.5 py-1 font-mono text-xs"
                            />
                          </td>
                          <td className="font-mono text-xs">{l.unit}</td>
                          <td className="text-center">
                            <input
                              type="checkbox"
                              disabled={isPeriodLocked}
                              checked={l.isSelfGenerated}
                              onChange={(e) => {
                                const next = [...period.energyLogs];
                                next[idx] = { ...l, isSelfGenerated: e.target.checked };
                                setPeriod((p) => ({ ...p, energyLogs: next }));
                              }}
                            />
                          </td>
                          <td className="font-mono-num text-right text-xs">
                            {l.isSelfGenerated ? (
                              <span className="text-amber-700">EXCL</span>
                            ) : (
                              fmt(l.quantity * l.gjFactor, 1)
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              disabled={isPeriodLocked}
                              onClick={() =>
                                setPeriod((p) => ({
                                  ...p,
                                  energyLogs: p.energyLogs.filter((x) => x.id !== l.id),
                                }))
                              }
                              className="text-[#475569] hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Total Energy: <strong>{fmt(activeMetrics.totalEnergyGj)} GJ</strong> ({fmt(activeMetrics.renewablePct)}% Renewable) · Scope 1: <strong>{fmt(activeMetrics.scope1Tco2e)} t</strong> · Scope 2 (CEA 0.675): <strong>{fmt(activeMetrics.scope2Tco2e)} t</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 08: WATER & AIR LOG ==================== */}
            {selectedCluster === 8 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numInput("Surface Withdrawal", period.waterAirLog.wdSurfaceKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, wdSurfaceKl: v } })), "1", "KL")}
                  {numInput("Groundwater Withdrawal", period.waterAirLog.wdGroundKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, wdGroundKl: v } })), "1", "KL")}
                  {numInput("3rd-Party Withdrawal", period.waterAirLog.wdThirdPartyKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, wdThirdPartyKl: v } })), "1", "KL")}
                  {numInput("Seawater Withdrawal", period.waterAirLog.wdSeawaterKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, wdSeawaterKl: v } })), "1", "KL")}
                  {numInput("Other Withdrawal", period.waterAirLog.wdOtherKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, wdOtherKl: v } })), "1", "KL")}
                  {numInput("Surface Discharge", period.waterAirLog.disSurfaceKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, disSurfaceKl: v } })), "1", "KL")}
                  {numInput("3rd-Party Discharge", period.waterAirLog.disThirdPartyKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, disThirdPartyKl: v } })), "1", "KL")}
                  {numInput("Other Discharge", period.waterAirLog.disOtherKl, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, disOtherKl: v } })), "1", "KL")}
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">ZLD Status</span>
                    <input
                      disabled={isPeriodLocked}
                      value={period.waterAirLog.zldStatus}
                      onChange={(e) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, zldStatus: e.target.value } }))}
                      className="mt-1 w-full border border-[#CBD5E1] px-2 py-1.5 text-xs"
                    />
                  </label>
                  {numInput("NOx Emissions", period.waterAirLog.noxMt, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, noxMt: v } })), "0.1", "MT")}
                  {numInput("SOx Emissions", period.waterAirLog.soxMt, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, soxMt: v } })), "0.1", "MT")}
                  {numInput("PM Emissions", period.waterAirLog.pmMt, (v) => setPeriod((p) => ({ ...p, waterAirLog: { ...p.waterAirLog, pmMt: v } })), "0.1", "MT")}
                </div>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Withdrawal: <strong>{fmt(activeMetrics.waterWithdrawalKl, 0)} KL</strong> − Discharge: <strong>{fmt(activeMetrics.waterDischargeKl, 0)} KL</strong> = Consumption: <strong>{fmt(activeMetrics.waterConsumptionKl, 0)} KL</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 09: WASTE & EPR (8 CPCB STREAMS) ==================== */}
            {selectedCluster === 9 && (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="brsr-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>CPCB Stream</th>
                        <th>Generated (MT)</th>
                        <th>Recycled</th>
                        <th>Reused</th>
                        <th>Landfill / Incin.</th>
                        <th>Vendor Cert.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {period.wasteLogs.map((w, idx) => (
                        <tr key={w.id}>
                          <td className="font-mono text-xs text-[#045940]">{w.streamCode}</td>
                          <td className="font-medium text-[#0F172A]">{w.streamName}</td>
                          {(["generatedMt", "recycledMt", "reusedMt", "landfillMt"] as const).map((field) => (
                            <td key={field}>
                              <input
                                type="number"
                                step="0.1"
                                disabled={isPeriodLocked}
                                value={w[field]}
                                onChange={(e) => {
                                  const next = [...period.wasteLogs];
                                  next[idx] = { ...w, [field]: Number(e.target.value) };
                                  setPeriod((p) => ({ ...p, wasteLogs: next }));
                                }}
                                className="w-20 border border-[#CBD5E1] px-1.5 py-1 font-mono text-xs"
                              />
                            </td>
                          ))}
                          <td className="text-center">
                            <input
                              type="checkbox"
                              disabled={isPeriodLocked}
                              checked={w.vendorCertificateRelied}
                              onChange={(e) => {
                                const next = [...period.wasteLogs];
                                next[idx] = { ...w, vendorCertificateRelied: e.target.checked };
                                setPeriod((p) => ({ ...p, wasteLogs: next }));
                              }}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Total Waste: <strong>{fmt(activeMetrics.totalWasteMt)} MT</strong> · Recovery Intensity: <strong>{fmt(activeMetrics.wasteRecoveryPct)}%</strong> · Vendor Cert Relied: <strong>{activeMetrics.vendorCertReliedAny ? "Yes" : "No"}</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 10: SAFETY & PERSON-HOURS ==================== */}
            {selectedCluster === 10 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numInput("Permanent Person-Hours", period.safetyLog.permPersonHours, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, permPersonHours: v } })), "1000", "hrs")}
                  {numInput("Contract Person-Hours", period.safetyLog.contractPersonHours, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, contractPersonHours: v } })), "1000", "hrs")}
                  {numInput("% Plants H&S Assessed", period.safetyLog.plantsHsAssessedPct, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, plantsHsAssessedPct: v } })), "1", "%")}
                  {numInput("LTIs (Employees)", period.safetyLog.ltiEmp, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, ltiEmp: v } })), "1")}
                  {numInput("LTIs (Workers)", period.safetyLog.ltiWorker, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, ltiWorker: v } })), "1")}
                  {numInput("Recordable (Emp)", period.safetyLog.recordableEmp, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, recordableEmp: v } })), "1")}
                  {numInput("Recordable (Workers)", period.safetyLog.recordableWorker, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, recordableWorker: v } })), "1")}
                  {numInput("Fatalities (Emp)", period.safetyLog.fatalitiesEmp, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, fatalitiesEmp: v } })), "1")}
                  {numInput("Fatalities (Workers)", period.safetyLog.fatalitiesWorker, (v) => setPeriod((p) => ({ ...p, safetyLog: { ...p.safetyLog, fatalitiesWorker: v } })), "1")}
                </div>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → LTIFR: <strong>{fmt(activeMetrics.ltifr)}</strong> per 1M hrs · TRIR: <strong>{fmt(activeMetrics.trir)}</strong> · Total Hours: <strong>{activeMetrics.totalPersonHours.toLocaleString("en-IN")}</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 11: TRAINING & APPRAISAL ==================== */}
            {selectedCluster === 11 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {numInput("NGRBC BoD %", period.trainingLog.ngrbcBodPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, ngrbcBodPct: v } })), "0.1", "%")}
                {numInput("NGRBC KMP %", period.trainingLog.ngrbcKmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, ngrbcKmpPct: v } })), "0.1", "%")}
                {numInput("NGRBC Employees %", period.trainingLog.ngrbcEmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, ngrbcEmpPct: v } })), "0.1", "%")}
                {numInput("NGRBC Workers %", period.trainingLog.ngrbcWorkerPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, ngrbcWorkerPct: v } })), "0.1", "%")}
                {numInput("H&S Employees %", period.trainingLog.hsEmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, hsEmpPct: v } })), "0.1", "%")}
                {numInput("H&S Workers %", period.trainingLog.hsWorkerPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, hsWorkerPct: v } })), "0.1", "%")}
                {numInput("Skill Emp %", period.trainingLog.skillEmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, skillEmpPct: v } })), "0.1", "%")}
                {numInput("Skill Workers %", period.trainingLog.skillWorkerPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, skillWorkerPct: v } })), "0.1", "%")}
                {numInput("Human Rights Emp %", period.trainingLog.humanRightsEmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, humanRightsEmpPct: v } })), "0.1", "%")}
                {numInput("Appraisal Emp %", period.trainingLog.appraisalEmpPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, appraisalEmpPct: v } })), "0.1", "%")}
                {numInput("Appraisal Workers %", period.trainingLog.appraisalWorkerPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, appraisalWorkerPct: v } })), "0.1", "%")}
                {numInput("Value Chain Trained %", period.trainingLog.valueChainTrainedPct, (v) => setPeriod((p) => ({ ...p, trainingLog: { ...p.trainingLog, valueChainTrainedPct: v } })), "0.1", "%")}
              </div>
            )}

            {/* ==================== CLUSTER 12: UNIFIED GRIEVANCE & LEGAL REGISTER ==================== */}
            {selectedCluster === 12 && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  {!isPeriodLocked && (
                    <button
                      type="button"
                      onClick={() =>
                        setPeriod((p) => ({
                          ...p,
                          grievances: [
                            ...p.grievances,
                            {
                              id: `gr-${Date.now()}`,
                              stakeholderGroup: "Employees",
                              issueCategory: "POSH",
                              filedCount: 0,
                              pendingCount: 0,
                              upheldCount: 0,
                              fineInr: 0,
                              appealFiled: false,
                              correctiveAction: "",
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-2.5 py-1 text-xs font-medium text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Grievance Row
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="brsr-table">
                    <thead>
                      <tr>
                        <th>Stakeholder</th>
                        <th>Category</th>
                        <th>Filed</th>
                        <th>Pending</th>
                        <th>Upheld</th>
                        <th>Fine (INR)</th>
                        <th>Corrective Action</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {period.grievances.map((g, idx) => (
                        <tr key={g.id}>
                          <td>
                            <select
                              disabled={isPeriodLocked}
                              value={g.stakeholderGroup}
                              onChange={(e) => {
                                const next = [...period.grievances];
                                next[idx] = { ...g, stakeholderGroup: e.target.value };
                                setPeriod((p) => ({ ...p, grievances: next }));
                              }}
                              className="border border-[#CBD5E1] bg-white px-1 py-1 text-xs"
                            >
                              {["Employees", "Workers", "Customers", "Communities", "Investors", "Value Chain", "Anonymous"].map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              disabled={isPeriodLocked}
                              value={g.issueCategory}
                              onChange={(e) => {
                                const next = [...period.grievances];
                                next[idx] = { ...g, issueCategory: e.target.value };
                                setPeriod((p) => ({ ...p, grievances: next }));
                              }}
                              className="border border-[#CBD5E1] bg-white px-1 py-1 text-xs"
                            >
                              {["POSH", "HR", "Wages", "H&S", "Anti-Bribery", "Conflict of Interest", "Env Law", "Consumer", "Anti-Competitive"].map((c) => (
                                <option key={c}>{c}</option>
                              ))}
                            </select>
                          </td>
                          {(["filedCount", "pendingCount", "upheldCount", "fineInr"] as const).map((field) => (
                            <td key={field}>
                              <input
                                type="number"
                                disabled={isPeriodLocked}
                                value={g[field]}
                                onChange={(e) => {
                                  const next = [...period.grievances];
                                  next[idx] = { ...g, [field]: Number(e.target.value) };
                                  setPeriod((p) => ({ ...p, grievances: next }));
                                }}
                                className="w-16 border border-[#CBD5E1] px-1 py-1 font-mono text-xs"
                              />
                            </td>
                          ))}
                          <td>
                            <input
                              disabled={isPeriodLocked}
                              value={g.correctiveAction}
                              onChange={(e) => {
                                const next = [...period.grievances];
                                next[idx] = { ...g, correctiveAction: e.target.value };
                                setPeriod((p) => ({ ...p, grievances: next }));
                              }}
                              className="w-44 border border-[#CBD5E1] px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              disabled={isPeriodLocked}
                              onClick={() =>
                                setPeriod((p) => ({
                                  ...p,
                                  grievances: p.grievances.filter((x) => x.id !== g.id),
                                }))
                              }
                              className="text-[#475569] hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 13: CYBER & DATA BREACH LOG ==================== */}
            {selectedCluster === 13 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {numInput("CERT-In Reportable Incidents", period.cyberLog.certInIncidentsCount, (v) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, certInIncidentsCount: v } })), "1")}
                  {numInput("Incidents w/ Customer PII", period.cyberLog.customerPiiBreachCount, (v) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, customerPiiBreachCount: v } })), "1")}
                  {numInput("Product Recalls", period.cyberLog.productRecallCount, (v) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, productRecallCount: v } })), "1")}
                  {numInput("Labelling % Turnover", period.cyberLog.labellingTurnoverPct, (v) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, labellingTurnoverPct: v } })), "0.1", "%")}
                  <label className="block text-xs sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Cyber &amp; Privacy Policy URL</span>
                    <input
                      disabled={isPeriodLocked}
                      value={period.cyberLog.privacyPolicyUrl}
                      onChange={(e) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, privacyPolicyUrl: e.target.value } }))}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs"
                    />
                  </label>
                </div>
                <label className="block text-xs">
                  <span className="font-mono text-[10px] uppercase text-[#475569]">Impact Summary (CERT-In Apr 2022)</span>
                  <textarea
                    rows={2}
                    disabled={isPeriodLocked}
                    value={period.cyberLog.impactSummary}
                    onChange={(e) => setPeriod((p) => ({ ...p, cyberLog: { ...p.cyberLog, impactSummary: e.target.value } }))}
                    className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </label>
                <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2 font-mono text-xs text-[#045940]">
                  LIVE CALC → Customer PII Breach Share: <strong>{fmt(activeMetrics.customerPiiBreachPct)}%</strong>
                </div>
              </div>
            )}

            {/* ==================== CLUSTER 14: POLICY & GOVERNANCE VAULT ==================== */}
            {selectedCluster === 14 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Board Committee Name</span>
                    <input
                      disabled={isReadOnly}
                      value={workspace.entity.boardCommitteeName}
                      onChange={(e) => setEntity({ boardCommitteeName: e.target.value })}
                      className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[10px] uppercase text-[#475569]">Review Frequency</span>
                    <select
                      disabled={isReadOnly}
                      value={workspace.entity.reviewFrequency}
                      onChange={(e) => setEntity({ reviewFrequency: e.target.value })}
                      className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option>Annually</option>
                      <option>Half-yearly</option>
                      <option>Quarterly</option>
                      <option>Biennially</option>
                    </select>
                  </label>
                </div>
                <label className="block text-xs">
                  <span className="font-mono text-[10px] uppercase text-[#475569]">Director&apos;s Statement (Sec B Q7)</span>
                  <textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={workspace.entity.directorStatement}
                    onChange={(e) => setEntity({ directorStatement: e.target.value })}
                    className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </label>

                <div className="overflow-x-auto">
                  <table className="brsr-table">
                    <thead>
                      <tr>
                        <th>Policy</th>
                        {PRINCIPLES.map((p) => (
                          <th key={p} className="text-center">{p}</th>
                        ))}
                        <th>VC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workspace.policies.map((pol, idx) => (
                        <tr key={pol.id}>
                          <td className="font-medium text-[#0F172A]">{pol.title}</td>
                          {PRINCIPLES.map((p) => (
                            <td key={p} className="text-center">
                              <input
                                type="checkbox"
                                disabled={isReadOnly}
                                checked={Boolean(pol.principles[p])}
                                onChange={(e) => {
                                  const next = [...workspace.policies];
                                  next[idx] = {
                                    ...pol,
                                    principles: { ...pol.principles, [p]: e.target.checked },
                                  };
                                  updateWorkspace((ws) => ({ ...ws, policies: next }));
                                }}
                              />
                            </td>
                          ))}
                          <td className="text-center">
                            <input
                              type="checkbox"
                              disabled={isReadOnly}
                              checked={pol.valueChainExt}
                              onChange={(e) => {
                                const next = [...workspace.policies];
                                next[idx] = { ...pol, valueChainExt: e.target.checked };
                                updateWorkspace((ws) => ({ ...ws, policies: next }));
                              }}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Link href="/policy-vault" className="inline-block font-mono text-[11px] font-medium text-[#1E40AF] hover:underline">
                  Upload additional Policy PDFs in Step 2 · Policy Vault →
                </Link>
              </div>
            )}

            {/* ==================== CLUSTER 15: QUALITATIVE & STAKEHOLDER CARDS ==================== */}
            {selectedCluster === 15 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#0F172A]">Material Risks &amp; Opportunities (Sec A Q26)</h3>
                  {!isPeriodLocked && (
                    <button
                      type="button"
                      onClick={() =>
                        setPeriod((p) => ({
                          ...p,
                          qualitative: {
                            ...p.qualitative,
                            materialRisks: [
                              ...p.qualitative.materialRisks,
                              { id: `mr-${Date.now()}`, topic: "", type: "Risk", rationale: "", mitigation: "", financialImpact: "Negative" },
                            ],
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white"
                    >
                      <Plus className="h-3 w-3" /> Add Material Topic
                    </button>
                  )}
                </div>
                {period.qualitative.materialRisks.map((mr, idx) => (
                  <div key={mr.id} className="grid grid-cols-1 gap-2 border border-[#CBD5E1] bg-[#F4F6F8] p-3 text-xs sm:grid-cols-4">
                    <input
                      placeholder="Topic"
                      value={mr.topic}
                      onChange={(e) => {
                        const next = [...period.qualitative.materialRisks];
                        next[idx] = { ...mr, topic: e.target.value };
                        setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, materialRisks: next } }));
                      }}
                      className="border border-[#CBD5E1] bg-white px-2 py-1"
                    />
                    <select
                      value={mr.type}
                      onChange={(e) => {
                        const next = [...period.qualitative.materialRisks];
                        next[idx] = { ...mr, type: e.target.value as "Risk" | "Opportunity" };
                        setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, materialRisks: next } }));
                      }}
                      className="border border-[#CBD5E1] bg-white px-2 py-1"
                    >
                      <option value="Risk">Risk</option>
                      <option value="Opportunity">Opportunity</option>
                    </select>
                    <input
                      placeholder="Rationale"
                      value={mr.rationale}
                      onChange={(e) => {
                        const next = [...period.qualitative.materialRisks];
                        next[idx] = { ...mr, rationale: e.target.value };
                        setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, materialRisks: next } }));
                      }}
                      className="border border-[#CBD5E1] bg-white px-2 py-1"
                    />
                    <input
                      placeholder="Mitigation"
                      value={mr.mitigation}
                      onChange={(e) => {
                        const next = [...period.qualitative.materialRisks];
                        next[idx] = { ...mr, mitigation: e.target.value };
                        setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, materialRisks: next } }));
                      }}
                      className="border border-[#CBD5E1] bg-white px-2 py-1"
                    />
                  </div>
                ))}

                <label className="block text-xs">
                  <span className="font-mono text-[10px] uppercase text-[#475569]">GHG Reduction Projects Summary (P6 E-Q8)</span>
                  <textarea
                    rows={2}
                    disabled={isPeriodLocked}
                    value={period.qualitative.ghgProjectsSummary}
                    onChange={(e) => setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, ghgProjectsSummary: e.target.value } }))}
                    className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    disabled={isPeriodLocked}
                    checked={period.qualitative.rrApplicable}
                    onChange={(e) => setPeriod((p) => ({ ...p, qualitative: { ...p.qualitative, rrApplicable: e.target.checked } }))}
                  />
                  Rehabilitation &amp; Resettlement (P8 E-Q2) applicable this period
                </label>
              </div>
            )}
          </div>

          {/* Guided Wizard Footer */}
          <div className="mt-6 flex items-center justify-between border-t border-[#CBD5E1] pt-4">
            <button
              type="button"
              disabled={selectedCluster <= 1}
              onClick={() => setSelectedCluster((c) => Math.max(1, c - 1))}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#0F172A] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous Cluster
            </button>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#045940]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Cluster {selectedCluster} of 15 · Live Auto-Save Active
            </div>
            {selectedCluster < 15 ? (
              <button
                type="button"
                onClick={() => setSelectedCluster((c) => Math.min(15, c + 1))}
                className="inline-flex items-center gap-1 rounded-[4px] bg-[#059669] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#045940]"
              >
                Next Cluster <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                href="/report-preview"
                className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Finish &amp; Export BRSR →
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
