import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lune7 — money you can trace",
    short_name: "Lune7",
    description: "Naira and USD wallets, bills, dollar cards, gift cards and eSIM — with live status on every transaction.",
    start_url: "/app",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#063F2E",
    icons: [
      { src: "/brand/lune7-app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
