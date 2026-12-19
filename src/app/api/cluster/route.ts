import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CyberUpdateSchema,
  EnergyLogCreateSchema,
  FinancialUpdateSchema,
  OperationalOutputSchema,
  PayrollUpdateSchema,
  SafetyUpdateSchema,
  WaterAirUpdateSchema,
} from "@/lib/schemas";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { clusterNo, data } = body as { clusterNo: number; data: Record<string, unknown> };

    const cy = await prisma.reportingPeriod.findFirst({ where: { isPrior: false } });
    if (!cy) return NextResponse.json({ error: "Active FY period not found" }, { status: 404 });
    if (cy.isLocked) {
      return NextResponse.json({ error: "Current reporting period is locked for filing." }, { status: 403 });
    }

    if (clusterNo === 2) {
      const parsed = FinancialUpdateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.auditedFinancial.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    if (clusterNo === 4) {
      const parsed = OperationalOutputSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.operationalOutput.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    if (clusterNo === 6) {
      const parsed = PayrollUpdateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.payrollSummary.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    if (clusterNo === 8) {
      const parsed = WaterAirUpdateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.waterAirLog.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    if (clusterNo === 10) {
      const parsed = SafetyUpdateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.safetyPersonHoursLog.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    if (clusterNo === 13) {
      const parsed = CyberUpdateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.cyberDataBreachLog.update({ where: { periodId: cy.id }, data: parsed.data });
      return NextResponse.json(res);
    }

    return NextResponse.json({ error: `Unsupported PATCH clusterNo: ${clusterNo}` }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update cluster" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clusterNo, data } = body as { clusterNo: number; data: Record<string, unknown> };
    const cy = await prisma.reportingPeriod.findFirst({ where: { isPrior: false } });
    if (!cy) return NextResponse.json({ error: "Active FY period not found" }, { status: 404 });

    if (clusterNo === 7) {
      const parsed = EnergyLogCreateSchema.safeParse(data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
      const res = await prisma.energyFuelLog.create({
        data: { periodId: cy.id, ...parsed.data },
      });
      return NextResponse.json(res, { status: 201 });
    }

    if (clusterNo === 3) {
      const res = await prisma.vendorLedgerEntry.create({
        data: {
          periodId: cy.id,
          vendorName: String(data.vendorName ?? "New Vendor"),
          category: String(data.category ?? "Raw Material"),
          spendCr: Number(data.spendCr ?? 0),
          isMsme: Boolean(data.isMsme),
          isDomestic: data.isDomestic !== false,
          isSustainable: Boolean(data.isSustainable),
          isTradingHouse: Boolean(data.isTradingHouse),
          isDealer: Boolean(data.isDealer),
          isRpt: Boolean(data.isRpt),
        },
      });
      return NextResponse.json(res, { status: 201 });
    }

    if (clusterNo === 12) {
      const res = await prisma.grievanceLegalEntry.create({
        data: {
          periodId: cy.id,
          stakeholderGroup: String(data.stakeholderGroup ?? "Employees"),
          issueCategory: String(data.issueCategory ?? "HR"),
          filedCount: Number(data.filedCount ?? 0),
          pendingCount: Number(data.pendingCount ?? 0),
          upheldCount: Number(data.upheldCount ?? 0),
          fineInr: Number(data.fineInr ?? 0),
          appealFiled: Boolean(data.appealFiled),
          correctiveAction: String(data.correctiveAction ?? ""),
        },
      });
      return NextResponse.json(res, { status: 201 });
    }

    return NextResponse.json({ error: `Unsupported POST clusterNo: ${clusterNo}` }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create record" },
      { status: 500 }
    );
  }
}
