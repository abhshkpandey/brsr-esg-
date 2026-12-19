"use client";

import React from "react";
import { useApp } from "@/components/AppProvider";
import { PrincipleChart } from "@/components/PrincipleChart";
import { Calculator } from "lucide-react";

export default function RegulatoryPage() {
  const { state, openFormulaDrawer } = useApp();
  if (!state) return <div className="py-10 font-mono text-xs text-[#475569]">Loading SEBI Regulatory View...</div>;

  const { entity, computed, conditionalSkips } = state;
  const fmt = (n: number, d = 2) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

  return (
    <div className="space-y-8">
      <div className="border-b-2 border-[#0F172A] pb-4">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
          Step 4 · SEBI Regulatory View · Sections A, B &amp; C (P1–P9)
        </div>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
          Auto-Populated SEBI BRSR Disclosures &amp; BRSR Core Matrix
        </h1>
        <p className="mt-1 text-xs text-[#475569]">
          100% of the 9 BRSR Core attributes and &gt;75% of mandatory Section A (26), Section B (12), and Section C Essential (68) disclosures derived deterministically from the 15 normalized clusters.
        </p>
      </div>

      {/* Section A Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
            Section A: General Disclosures (26 Auto-Populated)
          </h2>
          <table className="brsr-table">
            <thead>
              <tr>
                <th>BRSR Ref</th>
                <th>Disclosure</th>
                <th>Auto-Filled Value</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="font-mono text-xs">A Q1–Q2</td><td>CIN &amp; Legal Name</td><td className="font-mono text-xs text-[#0F172A]">{entity.cin} · {entity.legalName}</td><td className="font-mono text-[10px]">C01</td></tr>
              <tr><td className="font-mono text-xs">A Q13</td><td>Reporting Boundary</td><td>{entity.reportingBoundary} (incl. 2 subs/JVs)</td><td className="font-mono text-[10px]">C01</td></tr>
              <tr><td className="font-mono text-xs">A Q18</td><td>Operating Locations</td><td>{entity.sites.length} Sites ({entity.sites.filter((s) => s.siteType === "Plant").length} Plants)</td><td className="font-mono text-[10px]">C01</td></tr>
              <tr><td className="font-mono text-xs">A Q20a</td><td>Total Workforce (CY)</td><td className="font-mono-num">{computed.cy.totalWorkforce.toLocaleString("en-IN")} ({fmt(computed.cy.femaleWorkforcePct, 1)}% Female)</td><td className="font-mono text-[10px]">C05</td></tr>
              <tr><td className="font-mono text-xs">A Q24</td><td>CSR u/s 135 Applicability</td><td>{entity.csrApplicable ? "Yes" : "No"} · ₹{state.cyPeriod.financials?.csrSpendCr} Cr</td><td className="font-mono text-[10px]">C02</td></tr>
              <tr><td className="font-mono text-xs">A Q25</td><td>Grievance Mechanisms</td><td>{state.cyPeriod.grievances.length} categories tracked</td><td className="font-mono text-[10px]">C12</td></tr>
            </tbody>
          </table>
        </div>
        <div className="lg:col-span-5">
          <PrincipleChart />
        </div>
      </section>

      {/* Section C P1-P9 Core KPIs with Sub-Metrics */}
      <section className="border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display mb-3 text-lg font-bold text-[#0F172A]">
          Section C: Essential Indicators &amp; All 9 BRSR Core Attributes
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {computed.coreKpis.map((kpi) => (
            <div key={kpi.key} className="flex flex-col justify-between border border-[#CBD5E1] bg-white p-4">
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#045940]">
                  <span>Core #{kpi.no} · {kpi.brsrRef}</span>
                  <span>{kpi.principle}</span>
                </div>
                <h3 className="font-display mt-1 text-base font-bold text-[#0F172A]">
                  {kpi.attribute}
                </h3>
                <div className="mt-2 flex items-baseline gap-2 border-b border-[#CBD5E1] pb-2">
                  <span className="font-display text-2xl font-bold text-[#045940]">
                    {fmt(kpi.cyValue)}
                  </span>
                  <span className="font-mono text-xs text-[#475569]">{kpi.unit}</span>
                  <span className="ml-auto font-mono text-[11px] text-[#475569]">
                    PY: {fmt(kpi.pyValue)}
                  </span>
                </div>
                <dl className="mt-2 space-y-1 text-xs">
                  {kpi.subMetrics.map((m) => (
                    <div key={m.label} className="flex justify-between gap-2">
                      <dt className="text-[#475569]">{m.label}</dt>
                      <dd className="font-mono-num text-[#0F172A]">{m.cy}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <button
                type="button"
                onClick={() => openFormulaDrawer(kpi)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-[4px] border border-[#059669] bg-[#ECFDF5] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#045940] hover:bg-[#D1FAE5]"
              >
                <Calculator className="h-3.5 w-3.5" /> Show Formula &amp; Source Cluster
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Conditional Skips / Explicit N.A. Rationales */}
      <section className="border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display mb-2 text-base font-bold text-[#0F172A]">
          Hypercube N.A. Rationales (XBRL Pre-Flight Safe)
        </h2>
        <div className="overflow-x-auto">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Disclosure</th>
                <th>Status</th>
                <th>Explicit Rationale</th>
              </tr>
            </thead>
            <tbody>
              {conditionalSkips.map((sk) => (
                <tr key={sk.disclosure}>
                  <td className="font-medium text-[#0F172A]">{sk.disclosure}</td>
                  <td className="font-mono text-[11px]">{sk.status}</td>
                  <td className="text-xs text-[#475569]">{sk.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
