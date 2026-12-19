import { NextResponse } from "next/server";
import { getFullDashboardState } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getFullDashboardState();
    const filename = `BRSR_${state.entity.nseSymbol || state.entity.isin}_FY2025-26_in-capmkt-2026-02-28.xml`;
    return new NextResponse(state.xbrl.xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "XBRL generation failed" },
      { status: 500 }
    );
  }
}
