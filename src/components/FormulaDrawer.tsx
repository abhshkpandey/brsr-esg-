"use client";

import React from "react";
import { X, FileText, ArrowRight, Calculator, Database } from "lucide-react";
import { useApp } from "./AppProvider";
import Link from "next/link";

export function FormulaDrawer() {
  const { activeFormulaKpi, closeFormulaDrawer, state } = useApp();
  if (!activeFormulaKpi) return null;

  const attachedEvidence =
    state?.entity.evidence.filter((e) => e.coreKpiKey === activeFormulaKpi.key) ?? [];

  const signOff = state?.entity.signOffs.find((s) => s.coreKpiKey === activeFormulaKpi.key);

  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40">
      <div className="flex h-full w-full max-w-xl flex-col border-l-2 border-[#0F172A] bg-white">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#CBD5E1] px-6 py-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
              <span>Core #{activeFormulaKpi.no}</span>
              <span>·</span>
              <span>{activeFormulaKpi.principle}</span>
              <span>·</span>
              <span>{activeFormulaKpi.brsrRef}</span>
            </div>
            <h2 className="font-display mt-1 text-xl font-bold text-[#0F172A]">
              {activeFormulaKpi.attribute}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeFormulaDrawer}
            className="rounded-[4px] border border-[#CBD5E1] p-1.5 text-[#475569] hover:border-[#0F172A] hover:text-[#0F172A]"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Primary Values CY vs PY */}
          <div className="grid grid-cols-3 gap-4 border-b border-[#CBD5E1] pb-4">
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">CY (FY 2025–26)</div>
              <div className="font-display mt-1 text-2xl font-bold text-[#045940]">
                {fmt(activeFormulaKpi.cyValue)}
              </div>
              <div className="font-mono text-[11px] text-[#475569]">{activeFormulaKpi.unit}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">PY (FY 2024–25)</div>
              <div className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
                {fmt(activeFormulaKpi.pyValue)}
              </div>
              <div className="font-mono text-[11px] text-[#475569]">{activeFormulaKpi.unit}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#475569]">YoY Delta</div>
              <div className="font-display mt-1 text-2xl font-bold text-[#1E293B]">
                {activeFormulaKpi.yoyPct === null
                  ? "N/A"
                  : `${activeFormulaKpi.yoyPct > 0 ? "+" : ""}${activeFormulaKpi.yoyPct.toFixed(1)}%`}
              </div>
              <div className="font-mono text-[11px] text-[#475569]">
                {signOff?.status ?? "Draft"}
              </div>
            </div>
          </div>

          {/* Exact ISF Formula */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F172A]">
              <Calculator className="h-3.5 w-3.5 text-[#059669]" />
              ISF Industry Standards Formula
            </div>
            <div className="border-l-2 border-[#059669] bg-[#F4F6F8] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#045940]">
              {activeFormulaKpi.formula}
            </div>
            <p className="mt-2 text-xs text-[#475569]">{activeFormulaKpi.factorNote}</p>
          </div>

          {/* Raw Inputs & Source Clusters */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F172A]">
              <Database className="h-3.5 w-3.5 text-[#2563EB]" />
              Raw Inputs &amp; Source Clusters
            </div>
            <table className="brsr-table">
              <thead>
                <tr>
                  <th>Input / Factor</th>
                  <th>Value</th>
                  <th>Source Cluster</th>
                </tr>
              </thead>
              <tbody>
                {activeFormulaKpi.inputsBreakdown.map((inp) => (
                  <tr key={inp.label}>
                    <td>{inp.label}</td>
                    <td className="font-mono-num text-[#0F172A]">{inp.value}</td>
                    <td className="font-mono text-[11px] text-[#1E40AF]">{inp.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap gap-2">
              {activeFormulaKpi.sourceClusters.map((cNo) => (
                <Link
                  key={cNo}
                  href={`/intake?cluster=${cNo}`}
                  onClick={closeFormulaDrawer}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2.5 py-1 font-mono text-[11px] text-[#0F172A] hover:border-[#059669] hover:text-[#045940]"
                >
                  Open Cluster C{String(cNo).padStart(2, "0")} <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>

          {/* Sub-metrics CY vs PY */}
          <div>
            <div className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F172A]">
              Derived Sub-Metrics &amp; Intensities
            </div>
            <table className="brsr-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>CY (FY26)</th>
                  <th>PY (FY25)</th>
                </tr>
              </thead>
              <tbody>
                {activeFormulaKpi.subMetrics.map((m) => (
                  <tr key={m.label}>
                    <td>{m.label}</td>
                    <td className="font-mono-num font-medium text-[#045940]">{m.cy}</td>
                    <td className="font-mono-num text-[#475569]">{m.py}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* XBRL Tag */}
          <div className="border-t border-[#CBD5E1] pt-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#475569]">
              XBRL Taxonomy Tag (in-capmkt 2026-02-28)
            </div>
            <div className="mt-1 font-mono text-xs text-[#1E40AF]">
              {activeFormulaKpi.xbrlTag}
            </div>
          </div>

          {/* Attached Evidence */}
          <div className="border-t border-[#CBD5E1] pt-3">
            <div className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F172A]">
              Attached Audit Evidence ({attachedEvidence.length})
            </div>
            {attachedEvidence.length === 0 ? (
              <p className="text-xs text-[#475569]">No PDF evidence linked yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {attachedEvidence.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#0F172A]">
                      <FileText className="h-3.5 w-3.5 text-[#059669]" />
                      {ev.fileName}
                    </span>
                    <span className="font-mono text-[10px] text-[#475569]">
                      {ev.docType} · {ev.verifiedBy ?? "Unverified"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
