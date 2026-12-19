"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { RoleKey, ROLES } from "@/lib/constants";
import type { CoreKpiResult } from "@/lib/calc-engine";
import {
  STORAGE_KEY,
  WorkspaceState,
  computeWorkspaceDerived,
  createBlankWorkspace,
  createDemoWorkspace,
} from "@/lib/workspace-store";

interface DerivedState {
  computed: ReturnType<typeof computeWorkspaceDerived>["computed"];
  xbrl: ReturnType<typeof computeWorkspaceDerived>["xbrl"];
  conditionalSkips: ReturnType<typeof computeWorkspaceDerived>["conditionalSkips"];
  progress: ReturnType<typeof computeWorkspaceDerived>["progress"];
}

interface AppContextValue {
  role: RoleKey;
  setRole: (role: RoleKey) => void;
  roleMeta: (typeof ROLES)[number];
  isReadOnly: boolean;
  workspace: WorkspaceState;
  derived: DerivedState;
  updateWorkspace: (updater: (prev: WorkspaceState) => WorkspaceState) => void;
  startBlankReport: () => void;
  loadDemoData: () => void;
  saveDraftNow: () => void;
  exportJsonDraft: () => void;
  importJsonDraft: (jsonText: string) => { ok: boolean; error?: string };
  lastSavedAt: string | null;
  hydrated: boolean;
  // Backward-compatible state shape aliases for existing pages
  state: {
    entity: WorkspaceState["entity"] & {
      evidence: WorkspaceState["evidence"];
      signOffs: WorkspaceState["signOffs"];
      policies: WorkspaceState["policies"];
      valueChainPartners: WorkspaceState["valueChainPartners"];
    };
    cyPeriod: WorkspaceState["cyPeriod"];
    pyPeriod: WorkspaceState["pyPeriod"];
    computed: DerivedState["computed"];
    xbrl: DerivedState["xbrl"];
    conditionalSkips: DerivedState["conditionalSkips"];
  };
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  activeFormulaKpi: CoreKpiResult | null;
  openFormulaDrawer: (kpi: CoreKpiResult) => void;
  closeFormulaDrawer: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<RoleKey>("COMPANY_SECRETARY");
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createDemoWorkspace());
  const [hydrated, setHydrated] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [activeFormulaKpi, setActiveFormulaKpi] = useState<CoreKpiResult | null>(null);

  // Hydrate from localStorage on mount so data survives browser refreshes
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WorkspaceState;
        if (parsed && parsed.entity && parsed.cyPeriod && parsed.pyPeriod) {
          setWorkspace(parsed);
          setLastSavedAt(parsed.lastSavedAt ?? new Date().toISOString());
        }
      }
    } catch {
      // ignore corrupted localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save to localStorage whenever workspace changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      try {
        const ts = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...workspace, lastSavedAt: ts }));
        setLastSavedAt(ts);
      } catch {
        // ignore quota errors
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [workspace, hydrated]);

  const updateWorkspace = useCallback((updater: (prev: WorkspaceState) => WorkspaceState) => {
    setWorkspace((prev) => ({
      ...updater(prev),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const startBlankReport = useCallback(() => {
    const blank = createBlankWorkspace();
    setWorkspace(blank);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blank));
    } catch {}
    setLastSavedAt(blank.lastSavedAt);
  }, []);

  const loadDemoData = useCallback(() => {
    const demo = createDemoWorkspace();
    setWorkspace(demo);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
    } catch {}
    setLastSavedAt(demo.lastSavedAt);
  }, []);

  const saveDraftNow = useCallback(() => {
    const ts = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...workspace, lastSavedAt: ts }));
      setLastSavedAt(ts);
    } catch {}
  }, [workspace]);

  const exportJsonDraft = useCallback(() => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `EcoVeda_BRSR_Draft_${workspace.entity.nseSymbol || "CUSTOM"}_${workspace.cyPeriod.fyLabel.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [workspace]);

  const importJsonDraft = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as WorkspaceState;
      if (!parsed.entity || !parsed.cyPeriod || !parsed.pyPeriod) {
        return { ok: false, error: "Invalid draft JSON structure (missing entity/cyPeriod/pyPeriod)." };
      }
      const next = { ...parsed, lastSavedAt: new Date().toISOString() };
      setWorkspace(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setLastSavedAt(next.lastSavedAt);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Failed to parse JSON." };
    }
  }, []);

  const derived = useMemo(() => computeWorkspaceDerived(workspace), [workspace]);
  const roleMeta = ROLES.find((r) => r.key === role) ?? ROLES[0];
  const isReadOnly = Boolean(roleMeta.readOnly || workspace.entity.filingLocked);

  const compatState = useMemo(
    () => ({
      entity: {
        ...workspace.entity,
        evidence: workspace.evidence,
        signOffs: workspace.signOffs,
        policies: workspace.policies,
        valueChainPartners: workspace.valueChainPartners,
      },
      cyPeriod: workspace.cyPeriod,
      pyPeriod: workspace.pyPeriod,
      computed: derived.computed,
      xbrl: derived.xbrl,
      conditionalSkips: derived.conditionalSkips,
    }),
    [workspace, derived]
  );

  const noopRefresh = useCallback(async () => {
    saveDraftNow();
  }, [saveDraftNow]);

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        roleMeta,
        isReadOnly,
        workspace,
        derived,
        updateWorkspace,
        startBlankReport,
        loadDemoData,
        saveDraftNow,
        exportJsonDraft,
        importJsonDraft,
        lastSavedAt,
        hydrated,
        state: compatState,
        loading: !hydrated,
        error: null,
        refresh: noopRefresh,
        activeFormulaKpi,
        openFormulaDrawer: (kpi) => setActiveFormulaKpi(kpi),
        closeFormulaDrawer: () => setActiveFormulaKpi(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
