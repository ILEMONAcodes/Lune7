import type { Metadata } from "next";
import type { ReactNode } from "react";
import Shell from "@/components/Shell";

export const metadata: Metadata = { title: { default: "Lune7 app", template: "%s · Lune7" }, robots: { index: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
