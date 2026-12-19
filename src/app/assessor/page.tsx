"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import { downloadBrsrDocx } from "@/lib/docx-exporter";
import { Download, Printer, Lock, Unlock, CheckCircle2, AlertTriangle, FileText } from "lucide-react";

export default function AssessorPage() {
  const { workspace, derived, updateWorkspace, role } = useApp();
  const [newEvName, setNewEvName] = useState("");
  const [newEvKpi, setNewEvKpi] = useState("CORE_1_GHG");

  const { entity, evidence, signOffs } = workspace;
  const { xbrl, computed } = derived;

  const handleDownloadXbrl = () => {
    const blob = new Blob([xbrl.xml], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SEBI_BRSR_${entity.nseSymbol || "CUSTOM"}_${workspace.cyPeriod.fyLabel.replace(/\s+/g, "_")}_in-capmkt-2026-02-28.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#0F172A] pb-4">
        <div>
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
            Step 6 · External Assurance &amp; Pre-Filing Export
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
            Assessor Portal, XBRL Pre-Flight Validator &amp; Exports
          </h1>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              updateWorkspace((ws) => ({
                ...ws,
                entity: { ...ws.entity, filingLocked: !ws.entity.filingLocked },
              }))
            }
            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-2 text-xs font-medium ${entity.filingLocked ? "border-[#1E40AF] bg-[#EFF6FF] text-[#1E40AF]" : "border-[#0F172A] bg-white text-[#0F172A]"}`}
          >
            {entity.filingLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {entity.filingLocked ? "Unlock Data" : "Lock Filing Data"}
          </button>
          <Link href="/report-preview" className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#0F172A] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]">
            <Printer className="h-3.5 w-3.5" /> Report Preview / PDF
          </Link>
          <button type="button" onClick={() => downloadBrsrDocx(workspace)} className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white">
            <FileText className="h-3.5 w-3.5" /> Word (.docx)
          </button>
          <button type="button" onClick={handleDownloadXbrl} className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#059669] px-3.5 py-2 text-xs font-semibold text-white">
            <Download className="h-3.5 w-3.5" /> XBRL XML
          </button>
        </div>
      </div>

      {/* XBRL Pre-Flight Validator */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            XBRL Pre-Flight Validator ({xbrl.taxonomyVersion})
          </h2>
          <span className={`border px-2 py-0.5 font-mono text-[11px] font-semibold ${xbrl.isFilingReady ? "border-[#059669] bg-[#ECFDF5] text-[#045940]" : "border-red-600 bg-red-50 text-red-800"}`}>
            {xbrl.isFilingReady ? "ALL RULES PASS" : "BLOCKED BY ERRORS"}
          </span>
        </div>

        <table className="brsr-table">
          <thead>
            <tr>
              <th>Rule ID</th>
              <th>Status</th>
              <th>Taxonomy Tag</th>
              <th>Validation Result</th>
            </tr>
          </thead>
          <tbody>
            {xbrl.issues.map((iss) => (
              <tr key={iss.ruleId}>
                <td className="font-mono text-xs">{iss.ruleId}</td>
                <td>
                  <span className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${iss.severity === "PASS" ? "text-[#045940]" : "text-red-700"}`}>
                    {iss.severity === "PASS" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {iss.severity}
                  </span>
                </td>
                <td className="font-mono text-[11px] text-[#1E40AF]">{iss.tag}</td>
                <td className="text-xs">{iss.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Sign-offs */}
      <section className="border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display mb-2 text-lg font-bold text-[#0F172A]">
          BRSR Core Maker-Checker Sign-Off &amp; Evidence
        </h2>
        <table className="brsr-table">
          <thead>
            <tr>
              <th>Core KPI</th>
              <th>Status</th>
              <th>Evidence PDFs</th>
              <th className="no-print">Action</th>
            </tr>
          </thead>
          <tbody>
            {computed.coreKpis.map((kpi) => {
              const so = signOffs.find((s) => s.coreKpiKey === kpi.key);
              const evs = evidence.filter((e) => e.coreKpiKey === kpi.key);
              return (
                <tr key={kpi.key}>
                  <td className="font-medium text-[#0F172A]">{kpi.no}. {kpi.attribute}</td>
                  <td className="font-mono text-[10px]">{so?.status ?? "Draft"}</td>
                  <td>
                    {evs.map((ev) => (
                      <div key={ev.id} className="font-mono text-[10px] text-[#1E40AF]">{ev.fileName}</div>
                    ))}
                  </td>
                  <td className="no-print">
                    {so?.status !== "Checker Approved" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateWorkspace((ws) => ({
                            ...ws,
                            signOffs: [
                              ...ws.signOffs.filter((s) => s.coreKpiKey !== kpi.key),
                              { coreKpiKey: kpi.key, status: "Checker Approved", makerRole: so?.makerRole ?? "EHS_PLANT_OPS", checkerRole: role },
                            ],
                          }))
                        }
                        className="rounded-[4px] border border-[#059669] px-2 py-1 font-mono text-[10px] font-medium text-[#045940]"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newEvName.trim()) return;
            updateWorkspace((ws) => ({
              ...ws,
              evidence: [
                {
                  id: `ev-${Date.now()}`,
                  coreKpiKey: newEvKpi,
                  clusterNo: 1,
                  fileName: newEvName.endsWith(".pdf") ? newEvName : `${newEvName}.pdf`,
                  docType: "Audit Extract",
                  fyLabel: ws.cyPeriod.fyLabel,
                  verifiedBy: role,
                },
                ...ws.evidence,
              ],
            }));
            setNewEvName("");
          }}
          className="no-print mt-4 flex flex-wrap items-end gap-3 border border-[#CBD5E1] bg-[#F4F6F8] p-3 text-xs"
        >
          <select value={newEvKpi} onChange={(e) => setNewEvKpi(e.target.value)} className="border border-[#CBD5E1] bg-white px-2 py-1.5">
            {computed.coreKpis.map((k) => (
              <option key={k.key} value={k.key}>#{k.no} {k.attribute}</option>
            ))}
          </select>
          <input value={newEvName} onChange={(e) => setNewEvName(e.target.value)} placeholder="Evidence PDF name" className="w-60 border border-[#CBD5E1] bg-white px-2 py-1.5 font-mono" />
          <button type="submit" className="rounded-[4px] bg-[#0F172A] px-3 py-1.5 font-medium text-white">Attach Evidence</button>
        </form>
      </section>

      <section className="no-print border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display mb-2 text-base font-bold text-[#0F172A]">Live XBRL XML Preview</h2>
        <pre className="max-h-72 overflow-auto border border-[#CBD5E1] bg-[#0F172A] p-4 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
          {xbrl.xml}
        </pre>
      </section>
    </div>
  );
}
