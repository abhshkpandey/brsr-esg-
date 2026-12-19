import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { TopNav } from "@/components/TopNav";
import { FormulaDrawer } from "@/components/FormulaDrawer";

export const metadata: Metadata = {
  title: "EcoVeda — Minimum-Question BRSR & BRSR Core",
  description:
    "Ledger-first Indian ESG & SEBI BRSR / BRSR Core web application compressing 146 disclosures into 15 normalized raw input clusters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-[#0F172A]">
        <AppProvider>
          <TopNav />
          <main className="mx-auto w-full max-w-[1440px] px-5 py-6 md:px-8">{children}</main>
          <FormulaDrawer />
        </AppProvider>
      </body>
    </html>
  );
}
