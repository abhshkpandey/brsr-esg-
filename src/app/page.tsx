"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { PipelineSvg } from "@/components/PipelineSvg";
import { PrincipleChart } from "@/components/PrincipleChart";
import { AlertTriangle, CheckCircle2, Info, Calculator, ArrowRight } from "lucide-react";

export default function OverviewPage() {
  const { state, loading, error, openFormulaDrawer, roleMeta } = useApp();

  if (loading) {
    return (
      <div className="py-12 font-mono text-sm text-[#475569]">
        Loading normalized 15-cluster BRSR Core engine...
      </div>
    );
  }

  if (error || !state) {
    return (
      <div className="border-l-2 border-red-600 bg-red-50 p-4 text-sm text-red-900">
        <div className="font-semibold">Unable to load BRSR workspace</div>
        <p className="mt-1 font-mono text-xs">{error ?? "Empty state"}</p>
      </div>
    );
  }

  const { computed, entity, xbrl, conditionalSkips } = state;
  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

  const approvedCount = entity.signOffs.filter((s) => s.status === "Checker Approved").length;
  const skippedCount = conditionalSkips.filter((s) => s.status === "SKIPPED").length;

  return (
    <div className="space-y-8">
      {/* Compact Hero & Emphasis Metric Strip */}
      <section className="border-b-2 border-[#0F172A] pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              Collapse 146 SEBI BRSR disclosures into 15 raw input clusters
            </h1>
            <p className="mt-2 max-w-[74ch] text-sm leading-relaxed text-[#475569]">
              Ledger-first filing workspace for <strong className="text-[#0F172A]">{entity.legalName}</strong>{" "}
              (<span className="font-mono">{entity.cin}</span> · {entity.reportingBoundary}). Active role:{" "}
              <strong className="text-[#045940]">{roleMeta.label}</strong> ({roleMeta.assignedClusters.length}{" "}
              assigned clusters).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/intake"
              className="rounded-[4px] bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E293B]"
            >
              Open My Clusters →
            </Link>
            <Link
              href="/assessor"
              className="rounded-[4px] border border-[#059669] bg-[#ECFDF5] px-3.5 py-2 text-xs font-medium text-[#045940] hover:bg-[#D1FAE5]"
            >
              XBRL &amp; PDF Export
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 border-t border-[#CBD5E1] pt-5 md:grid-cols-4">
          <div>
            <div className="font-display text-3xl font-bold tracking-tight text-[#045940] md:text-4xl">
              146 → 15
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              Normalized raw input clusters auto-populating &gt;75% mandatory disclosures.
            </p>
          </div>
          <div>
            <div className="font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              9 / 9
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              BRSR Core KPIs computed ({approvedCount}/9 Checker Approved).
            </p>
          </div>
          <div>
            <div className="font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              ~893
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              XBRL tags (<span className="font-mono">{xbrl.taxonomyVersion}</span>) ·{" "}
              <span className={xbrl.isFilingReady ? "font-semibold text-[#045940]" : "font-semibold text-red-700"}>
                {xbrl.isFilingReady ? "PRE-FLIGHT PASS" : "ACTION NEEDED"}
              </span>
            </p>
          </div>
          <div>
            <div className="font-display text-3xl font-bold tracking-tight text-[#0F172A] md:text-4xl">
              0.675
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              CEA FY 2025–26 grid EF (tCO₂/MWh) · Shared IMF PPP{" "}
              <span className="font-mono">{computed.sharedPpp}</span>.
            </p>
          </div>
        </div>
      </section>

      {/* 5-Stage SVG Pipeline + P1-P9 Recharts Chart */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PipelineSvg />
        </div>
        <div className="lg:col-span-5">
          <PrincipleChart />
        </div>
      </section>

      {/* 9 BRSR Core Attributes Table (with Show Formula & Source Cluster drawer) */}
      <section className="border-t border-[#CBD5E1] pt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              9 BRSR Core Attributes — Deterministic Calculation Engine
            </h2>
            <p className="text-xs text-[#475569]">
              Hard-coded ISF Industry Standards Note formulas. Derived ratios are never manually editable.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[#475569]">
            {skippedCount} disclosures conditionally skipped by NIC / site flags
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>#</th>
                <th>BRSR Core Attribute</th>
                <th>Ref</th>
                <th>Primary Metric</th>
                <th className="text-right">CY (FY 25–26)</th>
                <th className="text-right">PY (FY 24–25)</th>
                <th className="text-right">YoY</th>
                <th>Clusters</th>
                <th>Trace</th>
              </tr>
            </thead>
            <tbody>
              {computed.coreKpis.map((kpi) => {
                const yoyHigh = kpi.yoyPct !== null && Math.abs(kpi.yoyPct) > 25;
                return (
                  <tr key={kpi.key}>
                    <td className="font-mono-num text-[#475569]">0{kpi.no}</td>
                    <td>
                      <div className="font-medium text-[#0F172A]">{kpi.attribute}</div>
                      <div className="font-mono text-[10px] text-[#475569]">{kpi.xbrlTag}</div>
                    </td>
                    <td className="font-mono text-[11px] text-[#045940]">{kpi.brsrRef}</td>
                    <td>{kpi.primaryLabel}</td>
                    <td className="font-mono-num whitespace-nowrap text-right font-semibold text-[#045940]">
                      {fmt(kpi.cyValue)} <span className="text-[10px] font-normal text-[#475569]">{kpi.unit}</span>
                    </td>
                    <td className="font-mono-num whitespace-nowrap text-right text-[#475569]">
                      {fmt(kpi.pyValue)}
                    </td>
                    <td className="font-mono-num whitespace-nowrap text-right">
                      {kpi.yoyPct === null ? (
                        "—"
                      ) : (
                        <span className={yoyHigh ? "font-semibold text-amber-700" : "text-[#0F172A]"}>
                          {kpi.yoyPct > 0 ? "+" : ""}
                          {kpi.yoyPct.toFixed(1)}%
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {kpi.sourceClusters.map((c) => (
                          <span
                            key={c}
                            className="border border-[#CBD5E1] bg-[#F4F6F8] px-1.5 py-0.5 font-mono text-[10px] text-[#0F172A]"
                          >
                            C{String(c).padStart(2, "0")}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => openFormulaDrawer(kpi)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] border border-[#059669] bg-white px-2 py-1 font-mono text-[10px] font-medium text-[#045940] hover:bg-[#ECFDF5]"
                      >
                        <Calculator className="h-3 w-3" /> Show Formula
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Anomaly Flags Band */}
      <section className="border-t border-b border-[#CBD5E1] bg-[#F4F6F8] px-5 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Real-Time Anomaly &amp; Guardrail Alerts ({computed.anomalies.length})
          </h2>
          <Link href="/regulatory" className="inline-flex items-center gap-1 text-xs font-medium text-[#045940] hover:underline">
            View full Regulatory Matrix <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {computed.anomalies.map((flag) => (
            <div
              key={flag.id}
              className={`border-l-2 bg-white px-3.5 py-3 text-xs ${
                flag.severity === "critical"
                  ? "border-red-600"
                  : flag.severity === "warning"
                    ? "border-amber-600"
                    : "border-[#2563EB]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase">
                  {flag.severity === "critical" ? (
                    <AlertTriangle className="h-3 w-3 text-red-600" />
                  ) : flag.severity === "warning" ? (
                    <AlertTriangle className="h-3 w-3 text-amber-600" />
                  ) : (
                    <Info className="h-3 w-3 text-[#2563EB]" />
                  )}
                  {flag.severity} · C{String(flag.clusterNo).padStart(2, "0")}
                </span>
                <span className="font-mono text-[10px] text-[#475569]">{flag.coreKpi}</span>
              </div>
              <div className="mt-1 font-semibold text-[#0F172A]">{flag.title}</div>
              <p className="mt-1 leading-relaxed text-[#475569]">{flag.detail}</p>
            </div>
          ))}
          {computed.anomalies.length === 0 && (
            <div className="flex items-center gap-2 text-xs text-[#045940]">
              <CheckCircle2 className="h-4 w-4" /> Zero anomalies detected.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
