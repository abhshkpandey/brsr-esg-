import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ValueChainSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entity = await prisma.entity.findFirst();
    if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });

    const parsed = ValueChainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const created = await prisma.valueChainPartner.create({
      data: {
        entityId: entity.id,
        partnerName: parsed.data.partnerName,
        partnerType: parsed.data.partnerType,
        shareOfTurnoverPct: parsed.data.shareOfTurnoverPct,
        tier: parsed.data.tier,
        status: parsed.data.status,
        useSpendProxy: parsed.data.useSpendProxy,
        energyGj: parsed.data.energyGj ?? null,
        scope1Tco2e: parsed.data.scope1Tco2e ?? null,
        scope2Tco2e: parsed.data.scope2Tco2e ?? null,
        waterKl: parsed.data.waterKl ?? null,
        wasteMt: parsed.data.wasteMt ?? null,
        msmeRegistered: parsed.data.msmeRegistered,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit partner data" },
      { status: 500 }
    );
  }
}
