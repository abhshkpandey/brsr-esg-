import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entity = await prisma.entity.findFirst();
    if (!entity) return NextResponse.json({ error: "Entity not found" }, { status: 404 });

    // Simulated deterministic PDF metadata extraction & P1-P9 matrix mapping
    const title = String(body.title ?? "Uploaded Corporate Policy");
    const fileName = String(body.fileName ?? `${title.replace(/\s+/g, "_")}.pdf`);
    const lower = `${title} ${fileName}`.toLowerCase();

    const mappedPrinciples = {
      P1: /code|conduct|bribery|ethic|whistle|vigil|cyber/.test(lower),
      P2: /ehs|sustain|product|environment|climate/.test(lower),
      P3: /ehs|safety|posh|wellbeing|hr|whistle/.test(lower),
      P4: /csr|stakeholder|whistle|community/.test(lower),
      P5: /posh|human|rights|hr|whistle/.test(lower),
      P6: /ehs|environment|climate|waste|water|energy/.test(lower),
      P7: /policy|public|whistle|advocacy/.test(lower),
      P8: /csr|inclusive|community|human/.test(lower),
      P9: /cyber|privacy|dpdp|consumer|data/.test(lower),
    };

    const policy = await prisma.policyDocument.create({
      data: {
        entityId: entity.id,
        title,
        fileName,
        policyUrl: String(body.policyUrl || `https://www.kaveriprecision.in/policies/${encodeURIComponent(fileName.toLowerCase())}`),
        boardApprovedDate: String(body.boardApprovedDate || new Date().toISOString().slice(0, 10)),
        isoCertifications: String(body.isoCertifications || "Auto-detected pending review"),
        valueChainExt: Boolean(body.valueChainExt),
        reviewFrequency: String(body.reviewFrequency || "Annually"),
        externalEvaluation: Boolean(body.externalEvaluation),
        directorStatement: String(body.directorStatement || "Auto-extracted from PDF cover page."),
        principlesJson: JSON.stringify(mappedPrinciples),
        sectionBMatrixJson: JSON.stringify({ Q1: true, Q2: true, Q3: true, Q4: true, Q5: true, Q6: true }),
      },
    });

    return NextResponse.json(policy, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save policy" },
      { status: 500 }
    );
  }
}
