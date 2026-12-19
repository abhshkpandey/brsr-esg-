"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { FileUp, Check, Minus, Trash2 } from "lucide-react";

const PRINCIPLES = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9"] as const;

export default function PolicyVaultPage() {
  const { workspace, updateWorkspace, isReadOnly } = useApp();
  const [title, setTitle] = useState("");
  const [fileName, setFileName] = useState("");
  const [boardDate, setBoardDate] = useState("2025-12-01");
  const [valueChainExt, setValueChainExt] = useState(true);

  const policies = workspace.policies;

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const lower = `${title} ${fileName}`.toLowerCase();
    const mapped = {
      P1: /code|conduct|bribery|ethic|whistle|vigil|cyber/.test(lower),
      P2: /ehs|sustain|product|environment|climate/.test(lower),
      P3: /ehs|safety|posh|wellbeing|hr|whistle/.test(lower),
      P4: /csr|stakeholder|whistle|community/.test(lower),
      P5: /posh|human|rights|hr|whistle/.test(lower),
      P6: /ehs|environment|climate|waste|water|energy/.test(lower),
      P7: /policy|public|whistle|advocacy/.test(lower),
      P8: /csr|inclusive|community|human/.test(lower),
      P9: /cyber|privacy|dpdp|consumer|data/.test(lower),
    };
    const fname = fileName || `${title.replace(/\s+/g, "_")}.pdf`;
    updateWorkspace((ws) => ({
      ...ws,
      policies: [
        {
          id: `pol-${Date.now()}`,
          title,
          fileName: fname,
          policyUrl: `https://policies.example.in/${encodeURIComponent(fname.toLowerCase())}`,
          boardApprovedDate: boardDate,
          isoCertifications: "Auto-mapped (review)",
          valueChainExt,
          reviewFrequency: "Annually",
          externalEvaluation: false,
          directorStatement: "",
          principles: mapped,
        },
        ...ws.policies,
      ],
    }));
    setTitle("");
    setFileName("");
  };

  return (
    <div className="space-y-8">
      <div className="border-b-2 border-[#0F172A] pb-4">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#1E40AF]">
          Step 2 · Cluster C14 · Section B Auto-Fill
        </div>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
          Policy Vault &amp; Section B Matrix (Q1–Q12 × P1–P9)
        </h1>
        <p className="mt-1 text-xs text-[#475569]">
          Upload corporate PDFs once. Metadata auto-maps into the live Section B matrix and exports into both Word (.docx) and PDF reports.
        </p>
      </div>

      {!isReadOnly && (
        <form onSubmit={handleUpload} className="grid grid-cols-1 gap-3 border border-[#CBD5E1] bg-[#F4F6F8] p-4 sm:grid-cols-5">
          <label className="block text-xs sm:col-span-2">
            <span className="font-mono text-[10px] uppercase text-[#475569]">Policy Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Supplier Sustainable Procurement Policy" className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">PDF File</span>
            <input type="file" accept=".pdf" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} className="mt-1 block w-full text-[11px] text-[#475569]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">Board Approval</span>
            <input type="date" value={boardDate} onChange={(e) => setBoardDate(e.target.value)} className="mt-1 w-full border border-[#CBD5E1] bg-white px-2 py-1.5 font-mono text-xs" />
          </label>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-1.5 text-[11px]">
              <input type="checkbox" checked={valueChainExt} onChange={(e) => setValueChainExt(e.target.checked)} />
              Extends to Value Chain
            </label>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-[4px] bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E40AF]">
              <FileUp className="h-3.5 w-3.5" /> Auto-Extract &amp; Map
            </button>
          </div>
        </form>
      )}

      <section>
        <h2 className="font-display mb-2 text-lg font-bold text-[#0F172A]">Auto-Populated Section B Coverage (P1–P9)</h2>
        <div className="overflow-x-auto">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Section B Question</th>
                {PRINCIPLES.map((p) => (
                  <th key={p} className="text-center">{p}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { q: "Q1a. Entity policy covers each principle", key: "all" },
                { q: "Q1b. Approved by Board of Directors", key: "date" },
                { q: "Q1c. Web link publicly accessible", key: "url" },
                { q: "Q3. Extends to Value Chain partners", key: "vc" },
              ].map((row) => (
                <tr key={row.q}>
                  <td className="font-medium text-[#0F172A]">{row.q}</td>
                  {PRINCIPLES.map((p) => {
                    const yes = policies.some((pol) => {
                      if (!pol.principles[p]) return false;
                      if (row.key === "vc") return pol.valueChainExt;
                      if (row.key === "date") return Boolean(pol.boardApprovedDate);
                      if (row.key === "url") return Boolean(pol.policyUrl);
                      return true;
                    });
                    return (
                      <td key={p} className="text-center">
                        {yes ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center border border-[#059669] bg-[#ECFDF5] text-[#045940]"><Check className="h-3 w-3" /></span>
                        ) : (
                          <span className="inline-flex h-5 w-5 items-center justify-center border border-[#CBD5E1] text-[#94A3B8]"><Minus className="h-3 w-3" /></span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display mb-2 text-lg font-bold text-[#0F172A]">Uploaded Corporate Policies ({policies.length})</h2>
        <div className="overflow-x-auto">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Policy Title</th>
                <th>PDF File</th>
                <th>Approved</th>
                <th>Value Chain</th>
                <th>Mapped Principles</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {policies.map((pol) => (
                <tr key={pol.id}>
                  <td className="font-medium text-[#0F172A]">{pol.title}</td>
                  <td className="font-mono text-[11px]">{pol.fileName}</td>
                  <td className="font-mono text-[11px]">{pol.boardApprovedDate}</td>
                  <td className="font-mono text-[11px]">{pol.valueChainExt ? "YES" : "No"}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {PRINCIPLES.filter((p) => pol.principles[p]).map((p) => (
                        <span key={p} className="border border-[#059669] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] text-[#045940]">{p}</span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <button type="button" onClick={() => updateWorkspace((ws) => ({ ...ws, policies: ws.policies.filter((x) => x.id !== pol.id) }))} className="text-[#475569] hover:text-red-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
