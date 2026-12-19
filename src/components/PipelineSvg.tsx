"use client";

import React from "react";
import Link from "next/link";

export function PipelineSvg() {
  return (
    <figure className="w-full">
      <div className="font-display mb-2 text-base font-semibold text-[#0F172A]">
        5-stage ledger-first pipeline (146 disclosures → 15 normalized clusters)
      </div>
      <svg
        className="viz block h-auto w-full"
        viewBox="0 0 760 225"
        role="img"
        aria-label="Five-stage minimum-question BRSR architecture pipeline"
      >
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
          <marker id="arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
          </marker>
        </defs>

        <text x="72" y="16" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#475569">1. ROLE INTAKE</text>
        <text x="242" y="16" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#045940">2. DATA CORE</text>
        <text x="410" y="16" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#475569">3. AUTO-ENGINE</text>
        <text x="556" y="16" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#475569">4. ASSURANCE</text>
        <text x="692" y="16" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#475569">5. FILING</text>

        {/* Stage 1 */}
        <Link href="/intake?cluster=2">
          <g className="pipe-node">
            <rect x="8" y="28" width="128" height="32" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <text x="72" y="48" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Finance / ERP</text>
          </g>
        </Link>
        <Link href="/intake?cluster=5">
          <g className="pipe-node">
            <rect x="8" y="67" width="128" height="32" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <text x="72" y="87" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">HR / Payroll</text>
          </g>
        </Link>
        <Link href="/intake?cluster=7">
          <g className="pipe-node">
            <rect x="8" y="106" width="128" height="32" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <text x="72" y="126" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">EHS / Plant Ops</text>
          </g>
        </Link>
        <Link href="/policy-vault">
          <g className="pipe-node">
            <rect x="8" y="145" width="128" height="32" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <text x="72" y="165" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Legal / CS Vault</text>
          </g>
        </Link>
        <Link href="/value-chain">
          <g className="pipe-node">
            <rect x="8" y="184" width="128" height="32" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
            <text x="72" y="204" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">IT &amp; Vendors</text>
          </g>
        </Link>

        {/* Connectors 1->2 */}
        <line x1="136" y1="44" x2="180" y2="90" stroke="#475569" strokeWidth="1" markerEnd="url(#arr)" />
        <line x1="136" y1="83" x2="180" y2="108" stroke="#475569" strokeWidth="1" markerEnd="url(#arr)" />
        <line x1="136" y1="122" x2="180" y2="122" stroke="#475569" strokeWidth="1" markerEnd="url(#arr)" />
        <line x1="136" y1="161" x2="180" y2="138" stroke="#475569" strokeWidth="1" markerEnd="url(#arr)" />
        <line x1="136" y1="200" x2="180" y2="156" stroke="#475569" strokeWidth="1" markerEnd="url(#arr)" />

        {/* Stage 2 */}
        <Link href="/intake">
          <g className="pipe-node">
            <rect x="184" y="64" width="116" height="116" rx="4" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
            <text x="242" y="106" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="26" fontWeight="700" fill="#045940">15</text>
            <text x="242" y="128" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#045940">Normalized</text>
            <text x="242" y="144" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#045940">Clusters</text>
            <text x="242" y="164" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">+ PY lock</text>
          </g>
        </Link>

        <line x1="300" y1="100" x2="342" y2="80" stroke="#059669" strokeWidth="1.4" markerEnd="url(#arr-em)" />
        <line x1="300" y1="146" x2="342" y2="164" stroke="#059669" strokeWidth="1.4" markerEnd="url(#arr-em)" />

        {/* Stage 3 */}
        <Link href="/regulatory">
          <g className="pipe-node">
            <rect x="346" y="42" width="128" height="72" rx="4" fill="#FFFFFF" stroke="#059669" strokeWidth="1.4" />
            <text x="410" y="70" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">CEA &amp; IMF Engine</text>
            <text x="410" y="88" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#045940">0.675 tCO₂/MWh</text>
            <text x="410" y="102" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">9 Core KPIs</text>
          </g>
        </Link>
        <Link href="/policy-vault">
          <g className="pipe-node">
            <rect x="346" y="130" width="128" height="72" rx="4" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.4" />
            <text x="410" y="158" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Policy Vault</text>
            <text x="410" y="176" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#1E40AF">Q1–Q12 × P1–P9</text>
            <text x="410" y="190" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">Sec B Auto-Map</text>
          </g>
        </Link>

        <line x1="474" y1="78" x2="504" y2="112" stroke="#475569" strokeWidth="1.2" markerEnd="url(#arr)" />
        <line x1="474" y1="166" x2="504" y2="132" stroke="#475569" strokeWidth="1.2" markerEnd="url(#arr)" />

        {/* Stage 4 */}
        <Link href="/assessor">
          <g className="pipe-node">
            <rect x="508" y="72" width="96" height="100" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
            <text x="556" y="114" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Assessor</text>
            <text x="556" y="130" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Portal</text>
            <text x="556" y="152" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">Evidence</text>
          </g>
        </Link>

        <line x1="604" y1="106" x2="634" y2="80" stroke="#475569" strokeWidth="1.2" markerEnd="url(#arr)" />
        <line x1="604" y1="138" x2="634" y2="164" stroke="#475569" strokeWidth="1.2" markerEnd="url(#arr)" />

        {/* Stage 5 */}
        <Link href="/assessor">
          <g className="pipe-node">
            <rect x="638" y="48" width="110" height="58" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
            <text x="693" y="75" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">SEBI PDF</text>
            <text x="693" y="92" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">Board Ready</text>
          </g>
        </Link>
        <Link href="/assessor">
          <g className="pipe-node">
            <rect x="638" y="138" width="110" height="58" rx="4" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
            <text x="693" y="165" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="12" fontWeight="600" fill="#045940">XBRL XML</text>
            <text x="693" y="182" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#475569">~893 tags</text>
          </g>
        </Link>
      </svg>
    </figure>
  );
}
