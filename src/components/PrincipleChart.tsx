"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { PRINCIPLE_INDICATOR_COUNTS } from "@/lib/constants";

export function PrincipleChart() {
  const data = PRINCIPLE_INDICATOR_COUNTS.map((p) => ({
    label: `${p.code} · ${p.name}`,
    Essential: p.essential,
    Leadership: p.leadership,
    coreLabel: p.coreLabel,
  }));

  return (
    <div className="w-full">
      <div className="font-display mb-2 text-base font-semibold text-[#0F172A]">
        Section C indicator distribution (P1–P9: 68 Essential + 40 Leadership)
      </div>
      <div className="h-[310px] w-full border border-[#CBD5E1] bg-white p-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 20, bottom: 4 }}>
            <CartesianGrid stroke="#E2E8F0" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 24]}
              tick={{ fontSize: 11, fontFamily: "IBM Plex Mono, monospace", fill: "#475569" }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={136}
              tick={{ fontSize: 11, fontFamily: "IBM Plex Sans, sans-serif", fill: "#0F172A" }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 0,
                border: "1px solid #0F172A",
                fontSize: "12px",
                fontFamily: "IBM Plex Sans, sans-serif",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", fontFamily: "IBM Plex Sans, sans-serif" }}
            />
            <Bar dataKey="Essential" stackId="a" fill="#059669" />
            <Bar dataKey="Leadership" stackId="a" fill="#CBD5E1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
