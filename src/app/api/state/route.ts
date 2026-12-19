import { NextResponse } from "next/server";
import { getFullDashboardState } from "@/lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getFullDashboardState();
    return NextResponse.json(state);
  } catch (err) {
    console.error("GET /api/state error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load state" },
      { status: 500 }
    );
  }
}
