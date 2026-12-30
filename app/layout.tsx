import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://lune7.vercel.app"),
  title: { default: "Lune7 — money you can trace", template: "%s · Lune7" },
  description:
    "Lune7 is one app where Nigerians hold naira and dollars, pay bills, spend internationally and buy digital products — with live status on every transaction and automatic refunds.",
  applicationName: "Lune7",
  openGraph: {
    title: "Lune7 — money you can trace",
    description:
      "Naira and USD wallets, transfers, bills, purpose-based dollar cards, gift cards and eSIM — traceable money for Nigeria.",
    siteName: "Lune7",
    type: "website",
    images: [{ url: "/brand/lune7-social-preview.svg", width: 1200, height: 630, alt: "Lune7 — money you can trace" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lune7 — money you can trace",
    description: "Traceable money for Nigeria: wallets, bills, dollar cards, gift cards, eSIM.",
    images: ["/brand/lune7-social-preview.svg"],
  },
  icons: { icon: "/icon.svg", apple: "/brand/lune7-app-icon.svg" },
};

export const viewport: Viewport = { themeColor: "#063F2E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
