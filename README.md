# EcoVeda — Minimum-Question BRSR & BRSR Core Web Application

Full-stack, ledger-first Indian ESG & SEBI BRSR / BRSR Core web application that compresses **146 SEBI BRSR disclosures** into **15 normalized raw input clusters**, auto-populating 100% of the **9 BRSR Core attributes** and >75% of mandatory Section A (26), Section B (12), and Section C Essential (68) disclosures.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Recharts
- **Backend & Database:** Prisma ORM (`prisma/schema.prisma`) with normalized relational tables for all 15 clusters, PY comparative locks, value chain partners, maker-checker sign-offs, and evidence attachments.
  - Defaults to SQLite (`file:./dev.db`) for instant zero-config local execution.
  - To switch to PostgreSQL in production, change `provider = "postgresql"` in `prisma/schema.prisma` and point `DATABASE_URL` in `.env` to your Postgres instance.
- **Validation:** Zod schemas (`src/lib/schemas.ts`) enforcing unit normalization, cross-field reconciliation (e.g., `femaleGrossWagesCr <= totalGrossWagesCr`), and SEBI XBRL serialization rules.
- **Calculation Engine:** `src/lib/calc-engine.ts` implementing exact ISF Industry Standards Note formulas (CEA FY 2025–26 `0.675 tCO₂/MWh`, DESNZ 2026 / US EPA fuel factors, shared IMF PPP rate across CY & PY, `is_self_generated` captive power double-counting guardrail, DPO, LTIFR, MSME %, RPT shares).
- **XBRL Serializer & Pre-Flight Validator:** `src/lib/xbrl-serializer.ts` generating `in-capmkt 2026-02-28` XML with absolute INR integers, decimal percentages, ISO 8601 duration (`PxxD`), ISIN primary context identifier, `NOTLISTED` fallback, and prior-year hypercube completeness checks.

## Seeded Entity (FY 2024–25 PY & FY 2025–26 CY)
- **Entity:** Kaveri Precision Components Ltd.
- **CIN:** `L29301MH1994PLC081245` · **ISIN:** `INE482A01020` · **MSEI:** `NOTLISTED`
- **NIC:** `29301` (Motor Vehicle Components), `28132` (Fluid Power)
- **Sites:** Chakan Plant 1 (eco-sensitive, PAT, ZLD), Hosur Plant 2 (water-stressed, ZLD), Sanand Plant 3 (ZLD), Pune Corporate HQ

## Quick Start
```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
