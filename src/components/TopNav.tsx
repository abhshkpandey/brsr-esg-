"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROLES, RoleKey } from "@/lib/constants";
import { useApp } from "./AppProvider";
import { Lock, ShieldCheck, FilePlus2, Database, Save, Download, Upload } from "lucide-react";

const NAV_STEPS = [
  { href: "/", label: "Overview" },
  { href: "/onboarding", label: "1. Scoping" },
  { href: "/policy-vault", label: "2. Policy Vault" },
  { href: "/intake", label: "3. 15 Clusters" },
  { href: "/regulatory", label: "4. Calc & P1–P9" },
  { href: "/value-chain", label: "5. Value Chain" },
  { href: "/assessor", label: "6. Assessor" },
  { href: "/report-preview", label: "7. Report & Export" },
];

export function TopNav() {
  const pathname = usePathname();
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    role,
    setRole,
    workspace,
    isReadOnly,
    startBlankReport,
    loadDemoData,
    saveDraftNow,
    exportJsonDraft,
    importJsonDraft,
    lastSavedAt,
  } = useApp();
  const isRegulatoryView = pathname.startsWith("/regulatory") || pathname.startsWith("/report-preview");

  const savedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "—";

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importJsonDraft(String(reader.result || ""));
      if (!res.ok) alert(res.error || "Invalid JSON draft");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b-2 border-[#0F172A] bg-white">
      {/* Top utility bar */}
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 py-2.5 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
              EcoVeda
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#045940]">
              BRSR Core 146→15
            </span>
          </Link>

          <div className="hidden items-center gap-2 border-l border-[#CBD5E1] pl-3 text-xs text-[#475569] xl:flex">
            <span className="font-medium text-[#0F172A]">
              {workspace.entity.legalName || "Blank Report (Untitled)"}
            </span>
            {workspace.entity.isin && (
              <span className="font-mono text-[11px]">{workspace.entity.isin}</span>
            )}
            <span
              className={`border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                workspace.mode === "blank"
                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF]"
                  : "border-[#059669] bg-[#ECFDF5] text-[#045940]"
              }`}
            >
              {workspace.mode === "blank" ? "BLANK MODE" : "DEMO DATA"} · {workspace.cyPeriod.fyLabel}
            </span>
            {workspace.entity.pyLocked && (
              <span className="inline-flex items-center gap-1 border border-[#CBD5E1] bg-[#F4F6F8] px-1.5 py-0.5 font-mono text-[10px] text-[#475569]">
                <Lock className="h-2.5 w-2.5" /> PY LOCKED
              </span>
            )}
            {workspace.entity.filingLocked && (
              <span className="inline-flex items-center gap-1 border border-[#1E40AF] bg-[#EFF6FF] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1E40AF]">
                <ShieldCheck className="h-2.5 w-2.5" /> FILING LOCKED
              </span>
            )}
          </div>
        </div>

        {/* Right Controls: Dual-Mode Toggle + RBAC */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[#0F172A] text-xs" role="group" aria-label="View Mode Toggle">
            <Link
              href="/intake"
              className={`px-2.5 py-1 font-medium transition-colors ${
                !isRegulatoryView
                  ? "bg-[#0F172A] text-white"
                  : "bg-white text-[#0F172A] hover:bg-[#F4F6F8]"
              }`}
            >
              Department Intake (15)
            </Link>
            <Link
              href="/regulatory"
              className={`border-l border-[#0F172A] px-2.5 py-1 font-medium transition-colors ${
                isRegulatoryView
                  ? "bg-[#045940] text-white"
                  : "bg-white text-[#0F172A] hover:bg-[#F4F6F8]"
              }`}
            >
              SEBI Regulatory (P1–P9)
            </Link>
          </div>

          <label className="flex items-center gap-1.5 text-xs text-[#475569]">
            <span className="hidden font-mono text-[10px] uppercase tracking-wider sm:inline">RBAC</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleKey)}
              className="rounded-[4px] border border-[#CBD5E1] bg-[#F4F6F8] px-2 py-1 font-sans text-xs font-medium text-[#0F172A] focus:border-[#059669] focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Step navigation + Workspace Controls Strip */}
      <nav className="border-t border-[#CBD5E1] bg-[#F4F6F8]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 md:px-8">
          <div className="flex items-center overflow-x-auto">
            {NAV_STEPS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap border-b-2 px-2.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#059669] bg-white text-[#045940]"
                      : "border-transparent text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Live Workspace Persistence Controls */}
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            <span className="hidden font-mono text-[10px] text-[#475569] lg:inline">
              Auto-saved {savedLabel}
            </span>
            <button
              type="button"
              onClick={startBlankReport}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#0F172A] bg-white px-2 py-1 text-[11px] font-medium text-[#0F172A] hover:bg-[#0F172A] hover:text-white"
              title="Clear all fields to empty/zero for your own company"
            >
              <FilePlus2 className="h-3 w-3" /> Start Blank Report
            </button>
            <button
              type="button"
              onClick={loadDemoData}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#059669] bg-[#ECFDF5] px-2 py-1 text-[11px] font-medium text-[#045940] hover:bg-[#D1FAE5]"
              title="Load sample manufacturing company data"
            >
              <Database className="h-3 w-3" /> Load Demo Data
            </button>
            <button
              type="button"
              onClick={saveDraftNow}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] text-[#1E293B] hover:border-[#0F172A]"
              title="Save draft to localStorage"
            >
              <Save className="h-3 w-3" /> Save
            </button>
            <button
              type="button"
              onClick={exportJsonDraft}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] text-[#1E293B] hover:border-[#0F172A]"
              title="Export JSON draft"
            >
              <Download className="h-3 w-3" /> JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] text-[#1E293B] hover:border-[#0F172A]"
              title="Import JSON draft"
            >
              <Upload className="h-3 w-3" /> Import
            </button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            {isReadOnly && (
              <span className="font-mono text-[10px] font-semibold text-[#1E40AF]">READ-ONLY</span>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
