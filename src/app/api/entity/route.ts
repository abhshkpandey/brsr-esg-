import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EntityUpdateSchema } from "@/lib/schemas";
import { mapPinToRbiTier } from "@/lib/constants";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const entity = await prisma.entity.findFirst();
    if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });

    const parsed = EntityUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await prisma.entity.update({
      where: { id: entity.id },
      data: parsed.data,
    });

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update entity" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entity = await prisma.entity.findFirst();
    if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });

    const pinCode = String(body.pinCode ?? "411001");
    const site = await prisma.site.create({
      data: {
        entityId: entity.id,
        name: String(body.name ?? "New Facility"),
        siteType: String(body.siteType ?? "Plant"),
        state: String(body.state ?? "Maharashtra"),
        country: String(body.country ?? "India"),
        pinCode,
        rbiTownTier: body.rbiTownTier || mapPinToRbiTier(pinCode),
        waterStressed: Boolean(body.waterStressed),
        ecoSensitive: Boolean(body.ecoSensitive),
        zldImplemented: Boolean(body.zldImplemented),
        patDesignated: Boolean(body.patDesignated),
      },
    });
    return NextResponse.json(site, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add site" },
      { status: 500 }
    );
  }
}
