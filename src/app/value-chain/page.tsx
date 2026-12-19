"use client";

import React, { useState } from "react";
import { useApp } from "@/components/AppProvider";
import { Send, Trash2 } from "lucide-react";

export default function ValueChainPage() {
  const { workspace, updateWorkspace, isReadOnly } = useApp();
  const [form, setForm] = useState({
    partnerName: "",
    partnerType: "Upstream" as "Upstream" | "Downstream",
    shareOfTurnoverPct: 3.5,
    tier: "Silver" as "Bronze" | "Silver" | "Gold",
    useSpendProxy: false,
    msmeRegistered: true,
    scope1Tco2e: 180,
    scope2Tco2e: 240,
  });

  const partners = workspace.valueChainPartners;
  const cappedShare = Math.min(75, partners.reduce((s, p) => s + p.shareOfTurnoverPct, 0));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.partnerName.trim()) return;
    updateWorkspace((ws) => ({
      ...ws,
      valueChainPartners: [
        {
          id: `vc-${Date.now()}`,
          partnerName: form.partnerName,
          partnerType: form.partnerType,
          shareOfTurnoverPct: form.shareOfTurnoverPct,
          tier: form.tier,
          status: form.useSpendProxy ? "Proxy Fallback" : "Submitted",
          useSpendProxy: form.useSpendProxy,
          energyGj: 0,
          scope1Tco2e: form.scope1Tco2e,
          scope2Tco2e: form.scope2Tco2e,
          waterKl: 0,
          wasteMt: 0,
          msmeRegistered: form.msmeRegistered,
        },
        ...ws.valueChainPartners,
      ],
    }));
    setForm({ ...form, partnerName: "" });
  };

  return (
    <div className="space-y-8">
      <div className="border-b-2 border-[#0F172A] pb-4">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
          Step 5 · Optional · SEBI Mar 28, 2025 Circular
        </div>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#0F172A]">
          Isolated 15-Minute Value Chain Micro-Form
        </h1>
        <p className="mt-1 text-xs text-[#475569]">
          Voluntary reporting for partners ≥2% of purchases/sales, capped at 75%. Spend-based proxy fallback keeps core filing unblocked.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-[#CBD5E1] bg-[#F4F6F8] p-4 sm:grid-cols-3">
        <div>
          <div className="font-mono text-[10px] uppercase text-[#475569]">Mapped Coverage</div>
          <div className="font-display text-2xl font-bold text-[#045940]">{cappedShare.toFixed(1)}% / 75%</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-[#475569]">Total Partners Logged</div>
          <div className="font-display text-2xl font-bold text-[#0F172A]">{partners.length}</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-[#475569]">Proxy Fallback Active</div>
          <div className="font-display text-2xl font-bold text-[#1E40AF]">{partners.filter((p) => p.useSpendProxy).length} partners</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-3 border border-[#CBD5E1] bg-white p-5 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-[#0F172A]">Supplier Quick Intake</h2>
          <input disabled={isReadOnly} value={form.partnerName} onChange={(e) => setForm({ ...form, partnerName: e.target.value })} placeholder="Partner Legal Name" className="w-full border border-[#CBD5E1] px-2.5 py-1.5 text-xs" />
          <div className="grid grid-cols-2 gap-3 text-xs">
            <select value={form.partnerType} onChange={(e) => setForm({ ...form, partnerType: e.target.value as "Upstream" | "Downstream" })} className="border border-[#CBD5E1] bg-white px-2 py-1.5">
              <option value="Upstream">Upstream</option>
              <option value="Downstream">Downstream</option>
            </select>
            <input type="number" step="0.1" value={form.shareOfTurnoverPct} onChange={(e) => setForm({ ...form, shareOfTurnoverPct: Number(e.target.value) })} className="border border-[#CBD5E1] px-2 py-1.5 font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value as "Bronze" | "Silver" | "Gold" })} className="border border-[#CBD5E1] bg-white px-2 py-1.5">
              <option value="Bronze">Bronze</option>
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.useSpendProxy} onChange={(e) => setForm({ ...form, useSpendProxy: e.target.checked })} />
              Use Spend Proxy
            </label>
          </div>
          {!isReadOnly && (
            <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-[4px] bg-[#059669] px-4 py-2 text-xs font-semibold text-white">
              <Send className="h-3.5 w-3.5" /> Submit Partner Micro-Form
            </button>
          )}
        </form>

        <div className="overflow-x-auto lg:col-span-7">
          <table className="brsr-table">
            <thead>
              <tr>
                <th>Partner</th>
                <th>Type</th>
                <th className="text-right">Share %</th>
                <th>Tier</th>
                <th>Status</th>
                <th className="text-right">Scope 1+2</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium text-[#0F172A]">{p.partnerName}</td>
                  <td>{p.partnerType}</td>
                  <td className="font-mono-num text-right">{p.shareOfTurnoverPct.toFixed(1)}%</td>
                  <td className="font-mono text-[11px]">{p.tier}</td>
                  <td className="font-mono text-[10px]">{p.status}</td>
                  <td className="font-mono-num text-right">{(p.scope1Tco2e + p.scope2Tco2e).toFixed(0)} t</td>
                  <td>
                    <button type="button" onClick={() => updateWorkspace((ws) => ({ ...ws, valueChainPartners: ws.valueChainPartners.filter((x) => x.id !== p.id) }))} className="text-[#475569] hover:text-red-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
