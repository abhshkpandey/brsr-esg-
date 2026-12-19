import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entity = await prisma.entity.findFirst();
    if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });

    if (body.action === "evidence") {
      const ev = await prisma.evidenceAttachment.create({
        data: {
          entityId: entity.id,
          coreKpiKey: String(body.coreKpiKey),
          clusterNo: Number(body.clusterNo ?? 1),
          fileName: String(body.fileName),
          docType: String(body.docType ?? "Audit Extract"),
          fyLabel: String(body.fyLabel ?? "FY 2025-26"),
          verifiedBy: body.verifiedBy ? String(body.verifiedBy) : null,
        },
      });
      return NextResponse.json(ev, { status: 201 });
    }

    if (body.action === "signoff") {
      const updated = await prisma.kpiSignOff.upsert({
        where: { coreKpiKey: String(body.coreKpiKey) },
        create: {
          entityId: entity.id,
          coreKpiKey: String(body.coreKpiKey),
          status: String(body.status ?? "Checker Approved"),
          makerRole: String(body.makerRole ?? "EHS_PLANT_OPS"),
          checkerRole: String(body.checkerRole ?? "COMPANY_SECRETARY"),
          signedAt: new Date(),
          notes: String(body.notes ?? ""),
        },
        update: {
          status: String(body.status ?? "Checker Approved"),
          checkerRole: String(body.checkerRole ?? "COMPANY_SECRETARY"),
          signedAt: new Date(),
          notes: String(body.notes ?? ""),
        },
      });
      return NextResponse.json(updated);
    }

    if (body.action === "toggle_lock") {
      const updated = await prisma.entity.update({
        where: { id: entity.id },
        data: { filingLocked: Boolean(body.filingLocked) },
      });
      await prisma.reportingPeriod.updateMany({
        where: { entityId: entity.id, isPrior: false },
        data: { isLocked: Boolean(body.filingLocked) },
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Unknown assessor action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update assessor state" },
      { status: 500 }
    );
  }
}
