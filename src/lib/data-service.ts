import { prisma } from "./prisma";
import { buildCoreKpisAndAnomalies, PeriodBundle } from "./calc-engine";
import { generateAndValidateXbrl } from "./xbrl-serializer";

export async function getFullDashboardState() {
  const entity = await prisma.entity.findFirst({
    include: {
      sites: true,
      policies: { orderBy: { uploadedAt: "desc" } },
      valueChainPartners: { orderBy: { shareOfTurnoverPct: "desc" } },
      evidence: { orderBy: { uploadedAt: "desc" } },
      signOffs: true,
      periods: {
        orderBy: { startDate: "asc" },
        include: {
          financials: true,
          operationalOutput: true,
          vendors: true,
          workforceRows: true,
          payrollRows: true,
          energyLogs: true,
          waterAirLog: true,
          wasteLogs: { orderBy: { streamCode: "asc" } },
          safetyLog: true,
          trainingLog: true,
          grievances: true,
          cyberLog: true,
          qualitativeCard: true,
        },
      },
    },
  });

  if (!entity) {
    throw new Error("No seeded entity found. Run `npm run db:seed`.");
  }

  const pyRaw = entity.periods.find((p) => p.isPrior) ?? null;
  const cyRaw = entity.periods.find((p) => !p.isPrior) ?? entity.periods[entity.periods.length - 1];

  const toBundle = (p: NonNullable<typeof cyRaw>): PeriodBundle => ({
    fyLabel: p.fyLabel,
    startDate: p.startDate,
    endDate: p.endDate,
    isPrior: p.isPrior,
    isLocked: p.isLocked,
    financials: p.financials,
    operationalOutput: p.operationalOutput,
    vendors: p.vendors,
    workforceRows: p.workforceRows,
    payrollRows: p.payrollRows,
    energyLogs: p.energyLogs,
    waterAirLog: p.waterAirLog,
    wasteLogs: p.wasteLogs,
    safetyLog: p.safetyLog,
    trainingLog: p.trainingLog,
    grievances: p.grievances,
    cyberLog: p.cyberLog,
  });

  const cyBundle = toBundle(cyRaw);
  const pyBundle = pyRaw ? toBundle(pyRaw) : null;

  const computed = buildCoreKpisAndAnomalies(cyBundle, pyBundle);
  const xbrl = generateAndValidateXbrl(
    {
      cin: entity.cin,
      isin: entity.isin,
      legalName: entity.legalName,
      scripCode: entity.scripCode,
      nseSymbol: entity.nseSymbol,
      mseiSymbol: entity.mseiSymbol,
      reportingBoundary: entity.reportingBoundary,
    },
    computed.cy,
    computed.py,
    computed.coreKpis,
    cyRaw.startDate,
    cyRaw.endDate,
    pyRaw?.startDate,
    pyRaw?.endDate,
    entity.isItBfsi
  );

  // Conditional skipping rules derived from NIC code & site flags
  const hasWaterStressedSite = entity.sites.some((s) => s.waterStressed);
  const hasEcoSensitiveSite = entity.sites.some((s) => s.ecoSensitive);
  const hasPatSite = entity.sites.some((s) => s.patDesignated);
  const qualitative = cyRaw.qualitativeCard;

  const conditionalSkips = [
    {
      disclosure: "P6 E-Q2 (PAT Scheme)",
      status: entity.isItBfsi || !hasPatSite ? "SKIPPED" : "ACTIVE",
      reason: entity.isItBfsi
        ? "IT/BFSI entity — Perform Achieve & Trade not applicable."
        : hasPatSite
          ? "Chakan Plant 1 is flagged PAT Designated Consumer."
          : "No site flagged PAT Designated Consumer.",
    },
    {
      disclosure: "P6 E-Q5 (Zero Liquid Discharge)",
      status: entity.isItBfsi ? "SKIPPED" : "ACTIVE",
      reason: entity.isItBfsi
        ? "Pure IT/BFSI entity — no industrial effluent."
        : "Manufacturing sites active — ZLD status required.",
    },
    {
      disclosure: "P6 L-Q1 (Water-Stressed Areas)",
      status: hasWaterStressedSite ? "ACTIVE" : "SKIPPED",
      reason: hasWaterStressedSite
        ? "Hosur Plant 2 is flagged water_stressed = true."
        : "No site located in CGWA water-stressed area.",
    },
    {
      disclosure: "P6 E-Q11 (Eco-Sensitive Zones)",
      status: hasEcoSensitiveSite ? "ACTIVE" : "SKIPPED",
      reason: hasEcoSensitiveSite
        ? "Chakan Plant 1 is adjacent to eco-sensitive zone."
        : "No site near eco-sensitive zone.",
    },
    {
      disclosure: "P8 E-Q2 (Rehabilitation & Resettlement)",
      status: qualitative?.rrApplicable ? "ACTIVE" : "SKIPPED",
      reason: "No R&R projects triggered during FY 2025-26.",
    },
    {
      disclosure: "P6 E-Q9 Stream F (Radioactive Waste)",
      status: "SKIPPED",
      reason: "Zero radioactive waste generated under NIC 29301.",
    },
  ];

  return {
    entity,
    cyPeriod: cyRaw,
    pyPeriod: pyRaw,
    computed,
    xbrl,
    conditionalSkips,
  };
}

export type DashboardState = Awaited<ReturnType<typeof getFullDashboardState>>;
