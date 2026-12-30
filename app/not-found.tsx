import Link from "next/link";
import { Wordmark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div>
        <Wordmark size={40} />
        <h1 style={{ fontSize: 34, margin: "22px 0 10px" }}>This page wandered off ☾</h1>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>The link may be old, or the page moved.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn">Back home</Link>
          <Link href="/app" className="btn btn-ghost">Open the app</Link>
        </div>
      </div>
    </main>
  );
}
