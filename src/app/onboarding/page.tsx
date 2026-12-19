"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { mapPinToRbiTier } from "@/lib/constants";
import { Lock, Plus, CheckCircle2, SkipForward, Trash2 } from "lucide-react";

export default function OnboardingPage() {
  const { workspace, derived, updateWorkspace, isReadOnly } = useApp();
  const [newSite, setNewSite] = useState({
    name: "",
    siteType: "Plant",
    state: "Maharashtra",
    pinCode: "411001",
    waterStressed: false,
    ecoSensitive: false,
    patDesignated: false,
    zldImplemented: true,
  });

  const e = workspace.entity;
  const setEntity = (patch: Partial<typeof e>) => {
    if (isReadOnly) return;
    updateWorkspace((ws) => ({ ...ws, entity: { ...ws.entity, ...patch } }));
  };

  const handleAddSite = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newSite.name.trim()) return;
    setEntity({
      sites: [
        ...e.sites,
        {
          id: `site-${Date.now()}`,
          name: newSite.name,
          siteType: newSite.siteType,
          state: newSite.state,
          country: "India",
          pinCode: newSite.pinCode,
          rbiTownTier: mapPinToRbiTier(newSite.pinCode),
          waterStressed: newSite.waterStressed,
          ecoSensitive: newSite.ecoSensitive,
          patDesignated: newSite.patDesignated,
          zldImplemented: newSite.zldImplemented,
        },
      ],
    });
    setNewSite({ ...newSite, name: "" });
  };

  return (
    <div className="space-y-8">
      <div className="border-b-2 border-[#0F172A] pb-4">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
          Step 1 · Cluster C01 · Company Secretary
        </div>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
          Entity &amp; NIC-Code Scoping (3-Min Onboarding)
        </h1>
        <p className="mt-1 text-xs text-[#475569]">
          Configure listing symbols (defaults to <span className="font-mono">NOTLISTED</span>), Standalone vs. Consolidated boundary, and site risk flags to auto-skip non-applicable disclosures. Changes auto-save in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 border border-[#CBD5E1] bg-white p-5 sm:grid-cols-2 lg:col-span-7">
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">Legal Entity Name</span>
            <input disabled={isReadOnly} value={e.legalName} onChange={(ev) => setEntity({ legalName: ev.target.value })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A] disabled:bg-[#F4F6F8]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">CIN</span>
            <input disabled={isReadOnly} value={e.cin} onChange={(ev) => setEntity({ cin: ev.target.value.toUpperCase() })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] disabled:bg-[#F4F6F8]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">ISIN (XBRL Primary Context)</span>
            <input disabled={isReadOnly} value={e.isin} onChange={(ev) => setEntity({ isin: ev.target.value.toUpperCase() })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] disabled:bg-[#F4F6F8]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">Reporting Boundary</span>
            <select disabled={isReadOnly} value={e.reportingBoundary} onChange={(ev) => setEntity({ reportingBoundary: ev.target.value as "Standalone" | "Consolidated" })} className="mt-1 w-full border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]">
              <option value="Standalone">Standalone</option>
              <option value="Consolidated">Consolidated</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">BSE Scrip Code</span>
            <input disabled={isReadOnly} value={e.scripCode} onChange={(ev) => setEntity({ scripCode: ev.target.value })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs text-[#0F172A]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">NSE Symbol</span>
            <input disabled={isReadOnly} value={e.nseSymbol} onChange={(ev) => setEntity({ nseSymbol: ev.target.value.toUpperCase() })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs text-[#0F172A]" />
          </label>
          <label className="block text-xs">
            <span className="font-mono text-[10px] uppercase text-[#475569]">MSEI Symbol</span>
            <input disabled={isReadOnly} value={e.mseiSymbol} onChange={(ev) => setEntity({ mseiSymbol: ev.target.value.toUpperCase() })} className="mt-1 w-full border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs text-[#0F172A]" />
          </label>
          <div className="flex flex-col justify-end gap-2 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled={isReadOnly} checked={e.isItBfsi} onChange={(ev) => setEntity({ isItBfsi: ev.target.checked, isManufacturing: !ev.target.checked })} />
              <span>Pure IT / BFSI Entity (auto-skip PAT, ZLD, mfg waste)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" disabled={isReadOnly} checked={e.pyLocked} onChange={(ev) => setEntity({ pyLocked: ev.target.checked })} />
              <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> Lock Prior-Year Comparative</span>
            </label>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#CBD5E1] bg-[#F4F6F8] p-4">
            <h2 className="font-display text-base font-bold text-[#0F172A]">Conditional Skipping Rules (Live)</h2>
            <ul className="mt-3 space-y-2">
              {derived.conditionalSkips.map((sk) => (
                <li key={sk.disclosure} className="flex items-start justify-between gap-3 border-b border-[#CBD5E1] pb-2 text-xs last:border-none">
                  <div>
                    <div className="font-medium text-[#0F172A]">{sk.disclosure}</div>
                    <div className="text-[11px] text-[#475569]">{sk.reason}</div>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-semibold ${sk.status === "SKIPPED" ? "border border-[#CBD5E1] bg-white text-[#475569]" : "border border-[#059669] bg-[#ECFDF5] text-[#045940]"}`}>
                    {sk.status === "SKIPPED" ? <SkipForward className="h-2.5 w-2.5" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
                    {sk.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="border-t border-[#CBD5E1] pt-6">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">Operating Sites ({e.sites.length})</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Site Name</th>
                <th>Type</th>
                <th>State</th>
                <th>PIN</th>
                <th>RBI Tier</th>
                <th>Water Stressed</th>
                <th>Eco-Sensitive</th>
                <th>PAT</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {e.sites.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium text-[#0F172A]">{s.name}</td>
                  <td>{s.siteType}</td>
                  <td>{s.state}</td>
                  <td className="font-mono text-xs">{s.pinCode}</td>
                  <td className="font-mono text-[11px] text-[#1E40AF]">{s.rbiTownTier}</td>
                  <td className="font-mono text-[11px]">{s.waterStressed ? "TRUE" : "false"}</td>
                  <td className="font-mono text-[11px]">{s.ecoSensitive ? "TRUE" : "false"}</td>
                  <td className="font-mono text-[11px]">{s.patDesignated ? "YES" : "No"}</td>
                  <td>
                    <button type="button" onClick={() => setEntity({ sites: e.sites.filter((x) => x.id !== s.id) })} className="text-[#475569] hover:text-red-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!isReadOnly && (
          <form onSubmit={handleAddSite} className="mt-4 flex flex-wrap items-end gap-3 border border-[#CBD5E1] bg-[#F4F6F8] p-4 text-xs">
            <label>
              <span className="font-mono text-[10px] uppercase text-[#475569]">Site Name</span>
              <input value={newSite.name} onChange={(ev) => setNewSite({ ...newSite, name: ev.target.value })} placeholder="e.g. Neemrana Plant 4" className="mt-1 block w-48 border border-[#CBD5E1] bg-white px-2 py-1.5" />
            </label>
            <label>
              <span className="font-mono text-[10px] uppercase text-[#475569]">State</span>
              <input value={newSite.state} onChange={(ev) => setNewSite({ ...newSite, state: ev.target.value })} className="mt-1 block w-36 border border-[#CBD5E1] bg-white px-2 py-1.5" />
            </label>
            <label>
              <span className="font-mono text-[10px] uppercase text-[#475569]">PIN Code</span>
              <input value={newSite.pinCode} onChange={(ev) => setNewSite({ ...newSite, pinCode: ev.target.value })} className="mt-1 block w-28 border border-[#CBD5E1] bg-white px-2 py-1.5 font-mono" />
            </label>
            <label className="flex items-center gap-1.5 pb-1.5">
              <input type="checkbox" checked={newSite.waterStressed} onChange={(ev) => setNewSite({ ...newSite, waterStressed: ev.target.checked })} />
              Water Stressed
            </label>
            <label className="flex items-center gap-1.5 pb-1.5">
              <input type="checkbox" checked={newSite.ecoSensitive} onChange={(ev) => setNewSite({ ...newSite, ecoSensitive: ev.target.checked })} />
              Eco-Sensitive
            </label>
            <button type="submit" className="inline-flex items-center gap-1 rounded-[4px] bg-[#0F172A] px-3 py-1.5 font-medium text-white">
              <Plus className="h-3.5 w-3.5" /> Add Site
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
