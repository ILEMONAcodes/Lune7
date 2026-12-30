import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lune7 — money you can trace",
  description:
    "Lune7 interactive frontend prototype: naira and USD wallets, transfers, bills, dollar cards, gift cards, eSIM, savings pockets and more. Sample data only, no real money.",
  openGraph: {
    title: "Lune7 — money you can trace",
    description:
      "Interactive prototype of the Lune7 fintech app (Phases 1–3) for team review. Sample data only.",
    siteName: "Lune7",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Lune7 — money you can trace",
    description: "Interactive prototype of the Lune7 fintech app for team review.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
