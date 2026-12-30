"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Wordmark } from "./Logo";
import { Mascot, Sticker } from "./Mascot";
import { useAppState, useMounted } from "./hooks";
import { IS_MOCK, services } from "@/lib/services";

const NAV: { group?: string; href: string; label: string; icon: string }[] = [
  { href: "/app", label: "Home", icon: "⌂" },
  { href: "/app/send", label: "Send money", icon: "↗" },
  { href: "/app/add-money", label: "Add money", icon: "＋" },
  { href: "/app/bills", label: "Bills", icon: "⚡" },
  { href: "/app/history", label: "History", icon: "◷" },
  { group: "Spend & travel", href: "/app/cards", label: "Dollar cards", icon: "▭" },
  { href: "/app/subscriptions", label: "Subscriptions", icon: "↻" },
  { href: "/app/gift-cards", label: "Gift cards", icon: "▤" },
  { href: "/app/esim", label: "eSIM", icon: "◉" },
  { href: "/app/shop", label: "Gadget shop", icon: "▯" },
  { group: "Grow & plan", href: "/app/wallets", label: "Wallets & convert", icon: "⇄" },
  { href: "/app/rates", label: "Rates & alerts", icon: "％" },
  { href: "/app/pockets", label: "Savings pockets", icon: "☾" },
  { href: "/app/splits", label: "Split a bill", icon: "◐" },
  { href: "/app/analytics", label: "Analytics & budgets", icon: "▦" },
  { href: "/app/rewards", label: "Rewards", icon: "★" },
  { href: "/app/referrals", label: "Referrals", icon: "♡" },
  { group: "Account", href: "/app/notifications", label: "Notifications", icon: "♪" },
  { href: "/app/security", label: "Security centre", icon: "⬢" },
  { href: "/app/profile", label: "Profile & settings", icon: "○" },
];

const BOTTOM = [
  { href: "/app", label: "Home", icon: "⌂" },
  { href: "/app/send", label: "Send", icon: "↗" },
  { href: "/app/bills", label: "Bills", icon: "⚡" },
  { href: "/app/cards", label: "Cards", icon: "▭" },
  { href: "/app/profile", label: "More", icon: "○" },
];

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/");
}

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const state = useAppState();
  const mounted = useMounted();
  const unread = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (mounted && !state.session) router.replace("/sign-in");
  }, [mounted, state.session, router]);

  if (!mounted || !state.session) {
    return <div className="main" style={{ textAlign: "center", paddingTop: 64 }}><div><Mascot mood="sleep" size={104} /></div><Wordmark size={34} /><p style={{ color: "var(--muted)", marginTop: 16 }}>{mounted ? "Taking you to sign in…" : "Loading your wallet…"}</p></div>;
  }

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="App navigation">
        <div className="brand" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Mascot mood="wave" size={46} />
          <Link href="/" aria-label="Lune7 home"><Wordmark size={27} /></Link>
        </div>
        {NAV.map((item) => (
          <div key={item.href}>
            {item.group && <div className="side-group">{item.group}</div>}
            <Link href={item.href} className={`side-link${isActive(pathname, item.href) ? " active" : ""}`} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
              <span className="side-icon" aria-hidden>{item.icon}</span>{item.label}
              {item.href === "/app/notifications" && unread > 0 && <span className="side-badge">{unread}</span>}
            </Link>
          </div>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <Mascot mood="calm" size={48} />
            <Sticker tone="lime" rotate={-3}>{IS_MOCK ? "Preview ☾" : "Live API"}</Sticker>
          </div>
          <div className="banner banner-mint" style={{ margin: 0, fontSize: 13 }}>
            {IS_MOCK ? "Preview mode — demo data, no real money moves." : "Connected to the Lune7 API."}
          </div>
          <button type="button" className="btn btn-ghost btn-sm btn-block" style={{ marginTop: 12 }}
            onClick={async () => { await services.auth.signOut(); router.push("/"); }}>
            Sign out
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="topbar">
          <Link href="/" aria-label="Lune7 home" style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Mascot mood="wave" size={34} /><Wordmark size={23} />
          </Link>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link href="/app/notifications" className="icon-btn" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} style={{ position: "relative" }}>
              ♪{unread > 0 && <span className="bottom-badge" style={{ top: -4, right: -4 }}>{unread}</span>}
            </Link>
            <Link href="/app/profile" aria-label="Profile and settings" style={{ display: "grid", placeItems: "center", width: 42, height: 42, flex: "none", borderRadius: "50%", background: "var(--pastel-1)", border: "2px solid var(--outline)", boxShadow: "0 3px 0 rgba(6,63,46,.9)", overflow: "hidden" }}>
              <Mascot mood="calm" size={36} />
            </Link>
          </span>
        </div>
        <main className="main">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="App navigation">
        {BOTTOM.map((item) => (
          <Link key={item.href} href={item.href} className={`bottom-link${isActive(pathname, item.href) ? " active" : ""}`} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
            <span className="b-icon" aria-hidden>{item.icon}</span>{item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
