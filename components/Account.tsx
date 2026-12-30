"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAppState } from "./hooks";
import { Banner, EmptyState, Field, PageHead, Toggle } from "./ui";
import { Mark, Wordmark } from "./Logo";
import { dateTime, money, parseAmount, timeAgo } from "@/lib/format";
import { IS_MOCK, services } from "@/lib/services";
import { Mascot, Sticker } from "./Mascot";

const PASTELS = ["var(--pastel-1)", "var(--pastel-3)", "var(--pastel-gold)", "var(--pastel-2)"];

export function Security() {
  const state = useAppState();
  const [limit, setLimit] = useState(String(state.security.dailyLimitMinor / 100));
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const sec = state.security;

  const saveLimit = async () => {
    setBusy(true); setError("");
    try {
      await services.account.setSecurity({ dailyLimitMinor: parseAmount(limit) });
      setNotice(`Daily limit set to ${money(parseAmount(limit), "NGN")}.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save."); }
    finally { setBusy(false); }
  };
  const changePin = async () => {
    setBusy(true); setError("");
    try {
      await services.auth.changePin(currentPin, newPin);
      setNotice("PIN changed. Use the new one from now on.");
      setCurrentPin(""); setNewPin("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not change PIN."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title="Security centre" sub="Biometrics, one active device, limits and sessions — the controls that keep your money yours."
        action={<Link href="/kyc" className="btn btn-ghost btn-sm">KYC Tier {state.user?.kycTier} · upgrade</Link>} />
      {error && <Banner tone="error">{error}</Banner>}
      {notice && <Banner tone="lime">{notice}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card" aria-label="Security settings" style={{ border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 10 }}>
            <Mascot mood={sec.frozen ? "sleep" : "calm"} size={72} />
            <div style={{ flex: "1 1 180px", minWidth: 0 }}>
              <h2 style={{ fontSize: 20 }}>Protections</h2>
              <p style={{ color: "var(--muted)", marginTop: 3, lineHeight: 1.5 }}>Lune keeps watch while you spend.</p>
            </div>
            <Sticker tone={sec.frozen ? "gold" : "lime"} rotate={-3}>{sec.frozen ? "Frozen" : "Guarded"}</Sticker>
          </div>
          <div className="kv" style={{ background: PASTELS[0], border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
              <span className="tx-icon" aria-hidden style={{ width: 42, height: 42, borderRadius: 15, background: "#fff" }}>◎</span>Biometric login
            </span>
            <Toggle label="Biometric login" checked={sec.biometrics} onChange={(v) => services.account.setSecurity({ biometrics: v })} />
          </div>
          <div className="kv" style={{ background: PASTELS[1], border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
              <span className="tx-icon" aria-hidden style={{ width: 42, height: 42, borderRadius: 15, background: "#fff" }}>▯</span>One active device
            </span>
            <Toggle label="One active device" checked={sec.oneActiveDevice} onChange={(v) => services.account.setSecurity({ oneActiveDevice: v })} />
          </div>
          <div className="kv" style={{ background: PASTELS[2], border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
              <span className="tx-icon" aria-hidden style={{ width: 42, height: 42, borderRadius: 15, background: "#fff" }}>◐</span>24h reduced limit on new device
            </span>
            <Toggle label="New device cooling-off" checked={sec.newDeviceCoolingOff} onChange={(v) => services.account.setSecurity({ newDeviceCoolingOff: v })} />
          </div>
          <div className="kv" style={{ background: PASTELS[3], border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--ink)" }}>
              <span className="tx-icon" aria-hidden style={{ width: 42, height: 42, borderRadius: 15, background: "#fff" }}>❄</span>Freeze account
            </span>
            <Toggle label="Freeze account" checked={sec.frozen} onChange={async (v) => {
              await services.account.setSecurity({ frozen: v });
              setNotice(v ? "Account frozen — no money can move." : "Account unfrozen.");
            }} />
          </div>
          {sec.frozen && <Banner tone="error">Your account is frozen. Transfers, bills and card funding are blocked until you unfreeze.</Banner>}
          <div style={{ marginTop: 20 }}>
            <Field label="Daily transfer limit (₦)" hint={`Current: ${money(sec.dailyLimitMinor, "NGN")} · KYC Tier ${state.user?.kycTier} ceiling applies.`}>
              <input className="input input-amount" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Daily limit in naira" />
            </Field>
            <button type="button" className="btn btn-block" disabled={busy || parseAmount(limit) <= 0} onClick={saveLimit}>Save limit</button>
          </div>
        </section>

        <div className="grid" style={{ gap: 18 }}>
          <section className="card" aria-label="Change PIN" style={{ background: "var(--pastel-3)", border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <h2 style={{ fontSize: 19 }}>Change transaction PIN</h2>
              <Sticker tone="mint" rotate={3}>4 digits, only yours</Sticker>
            </div>
            <Field label="Current PIN">
              <input className="input" type="password" inputMode="numeric" maxLength={4} value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" autoComplete="current-password" />
            </Field>
            <Field label="New PIN">
              <input className="input" type="password" inputMode="numeric" maxLength={4} value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" autoComplete="new-password" />
            </Field>
            <button type="button" className="btn btn-block" disabled={busy || currentPin.length !== 4 || newPin.length !== 4} onClick={changePin}>
              Change PIN
            </button>
          </section>

          <section className="card" aria-label="Active sessions">
            <h2 style={{ fontSize: 19, marginBottom: 8 }}>Sessions & devices</h2>
            {state.sessions.map((s, i) => (
              <div key={s.id} className="kv" style={{ background: s.current ? "var(--pastel-1)" : "#fff", border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0, color: "var(--ink)", fontWeight: 650 }}>
                  <span className="avatar-big" aria-hidden style={{ width: 48, height: 48, fontSize: 19, background: s.current ? "var(--lime)" : PASTELS[i % 4] }}>▯</span>
                  <span>{s.device}{s.current && <> <Sticker tone="lime" rotate={-2}>this device</Sticker></>}<br /><small style={{ color: "var(--muted)" }}>{s.location} · {timeAgo(s.lastActive)}{s.current ? " · this device" : ""}</small></span>
                </span>
                {!s.current && (
                  <button type="button" className="chip" onClick={async () => {
                    await services.account.revokeSession(s.id);
                    setNotice(`Signed out ${s.device}.`);
                  }}>Revoke</button>
                )}
              </div>
            ))}
            <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 14, lineHeight: 1.6 }}>
              Do not recognise a session? Revoke it, freeze the account, then contact support with any transaction reference.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function Profile() {
  const state = useAppState();
  const router = useRouter();
  const [fullName, setFullName] = useState(state.user?.fullName ?? "");
  const [email, setEmail] = useState(state.user?.email ?? "");
  const [phone, setPhone] = useState(state.user?.phone ?? "");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;

  const save = async () => {
    setBusy(true); setError("");
    try {
      await services.account.updateProfile({ fullName, email, phone });
      setNotice("Profile saved ✓");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save."); }
    finally { setBusy(false); }
  };

  const links: [string, string, string][] = [
    ["/app/notifications", "♪ Notifications", unread ? `${unread} unread` : "All caught up"],
    ["/app/security", "⬢ Security centre", "PIN, limits, sessions, freeze"],
    ["/kyc", "✓ Identity & KYC", `Tier ${state.user?.kycTier} — raise your limits`],
    ["/app/wallets", "⇄ Wallets & convert", "NGN and USD balances"],
    ["/app/rates", "％ Rates & alerts", "Live USD/NGN and gift card rates"],
    ["/app/analytics", "▦ Analytics & budgets", "Spending patterns and caps"],
    ["/app/categories", "▤ Categories", "Where the money went"],
    ["/app/rewards", "★ Rewards", `${state.rewardsPoints.toLocaleString()} points`],
    ["/app/referrals", "♡ Referrals", `Code ${state.user?.referralCode}`],
    ["/app/shop/orders", "▯ My orders", `${state.orders.length} gadget orders`],
    ["/brand", "☾ Brand kit", "Logo, colours and usage"],
  ];

  return (
    <div>
      <PageHead title="Profile & settings" sub={`${state.user?.fullName} · ${state.user?.email} · KYC Tier ${state.user?.kycTier}`} />
      {error && <Banner tone="error">{error}</Banner>}
      {notice && <Banner tone="lime">{notice}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card" aria-label="Edit profile" style={{ border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", background: "var(--pastel-1)", position: "relative", overflow: "hidden" }}>
          <span aria-hidden style={{ position: "absolute", right: -10, top: -44, fontSize: 150, lineHeight: 1, color: "var(--primary)", opacity: 0.12, pointerEvents: "none" }}>☾</span>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20, flexWrap: "wrap", position: "relative" }}>
            <span style={{ position: "relative", flex: "none" }}>
              <span className="avatar-big" style={{ width: 84, height: 84, background: "#fff", overflow: "hidden" }}>
                <Mascot mood="wave" size={76} />
              </span>
              <span className="tx-icon credit" aria-hidden style={{ position: "absolute", right: -8, bottom: -8, width: 36, height: 36, borderRadius: 13, fontSize: 16 }}>{state.user?.firstName?.[0] ?? "☾"}</span>
            </span>
            <div style={{ flex: "1 1 190px", minWidth: 0 }}>
              <p className="big-name" style={{ fontSize: "clamp(24px,6vw,32px)" }}>{state.user?.fullName}</p>
              <p style={{ color: "#3E5B4C", fontWeight: 600, marginTop: 4, overflowWrap: "anywhere" }}>Account {state.user?.accountNumber} · Lune7 (partner bank)</p>
              <p style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Sticker tone="lime" rotate={-3}>KYC Tier {state.user?.kycTier}</Sticker>
                <Sticker tone="gold" rotate={2}>★ {state.rewardsPoints.toLocaleString()} pts</Sticker>
              </p>
            </div>
          </div>
          <Field label="Full name"><input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" /></Field>
          <Field label="Email"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
          <Field label="Phone"><input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" /></Field>
          <button type="button" className="btn btn-block" disabled={busy || !fullName.trim()} onClick={save}>{busy ? "Saving…" : "Save profile"}</button>
          <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 12 }}
            onClick={async () => { await services.auth.signOut(); router.push("/"); }}>
            Sign out
          </button>
          {IS_MOCK && (
            <button type="button" className="btn btn-outline btn-block" style={{ marginTop: 12 }}
              onClick={() => { services.resetDemo(); setNotice("Demo data reset to the seeded wallet. Sign in again to continue."); router.push("/sign-in"); }}>
              Reset demo data
            </button>
          )}
        </section>
        <nav className="card" aria-label="More sections" style={{ padding: "14px 16px", border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
          {links.map(([href, label, sub], i) => (
            <Link key={href} href={href} className="tx-row" style={{ background: PASTELS[i % 4], border: "2px solid var(--outline)", boxShadow: "0 3px 0 rgba(6,63,46,.9)", marginBottom: 10, padding: "12px 14px" }}>
              <span className="tx-icon" aria-hidden style={{ background: "#fff" }}>{label.split(" ")[0]}</span>
              <span className="tx-main">
                <span className="tx-title">{label.split(" ").slice(1).join(" ")}</span>
                <span className="tx-detail">{sub}</span>
              </span>
              <span aria-hidden style={{ color: "var(--deep)", fontWeight: 900, fontSize: 19 }}>→</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function Notifications() {
  const state = useAppState();
  const unread = state.notifications.filter((n) => !n.read).length;
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <PageHead title="Notifications" sub="Status changes, renewal warnings and rate alerts — the moments that matter."
        action={unread > 0
          ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => services.account.markAllNotificationsRead()}>Mark all read</button>
          : undefined} />
      <div className="card card-mint" style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18, border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
        <Mascot mood={unread > 0 ? "wave" : "sleep"} size={68} />
        <div style={{ flex: "1 1 190px", minWidth: 0 }}>
          <p className="sentence-head" style={{ fontSize: "clamp(19px,5vw,25px)" }}>{unread > 0 ? <><span className="blank">{unread} new</span> for you</> : <>All <span className="blank">caught up</span></>}</p>
          <p style={{ color: "#3E5B4C", marginTop: 4 }}>Only the moments that matter.</p>
        </div>
        <Sticker tone={unread > 0 ? "lime" : "mint"} rotate={-3}>{unread > 0 ? `${unread} unread` : "Quiet"}</Sticker>
      </div>
      {state.notifications.length === 0 ? (
        <EmptyState title="All quiet" body="When money moves, renews or crosses a rate you set, it will land here." />
      ) : (
        <section className="card" aria-label="Notifications list" style={{ padding: "14px 16px" }}>
          {state.notifications.map((n, i) => {
            const inner = (
              <>
                <span className={`tx-icon${n.read ? "" : " credit"}`} aria-hidden style={n.read ? { background: PASTELS[i % 4] } : undefined}>{n.read ? "♪" : "●"}</span>
                <span className="tx-main">
                  <span className="tx-title">{n.title}</span>
                  <span className="tx-detail" style={{ whiteSpace: "normal", lineHeight: 1.5 }}>{n.body}</span>
                  <span className="tx-detail">{dateTime(n.at)} · {timeAgo(n.at)}</span>
                </span>
                {!n.read && <span className="status-pill status-pending">new</span>}
              </>
            );
            const rowStyle = {
              background: n.read ? "#fff" : "var(--pastel-1)", border: "2px solid var(--outline)",
              boxShadow: "0 3px 0 rgba(6,63,46,.9)", marginBottom: 10, padding: "12px 14px",
            } as const;
            return n.href ? (
              <Link key={n.id} href={n.href} className="tx-row" style={rowStyle} onClick={() => services.account.markNotificationRead(n.id)}>{inner}</Link>
            ) : (
              <button key={n.id} type="button" className="tx-row" style={{ ...rowStyle, width: "100%", textAlign: "left", font: "inherit", cursor: "pointer" }}
                onClick={() => services.account.markNotificationRead(n.id)}>{inner}</button>
            );
          })}
        </section>
      )}
    </div>
  );
}

export function Brand() {
  const assets: [string, string][] = [
    ["Primary mark", "/brand/lune7-mark.svg"],
    ["Reversed mark", "/brand/lune7-mark-reversed.svg"],
    ["Mono deep", "/brand/lune7-mark-mono-deep.svg"],
    ["Mono black", "/brand/lune7-mark-mono-black.svg"],
    ["Mono white", "/brand/lune7-mark-mono-white.svg"],
    ["Lockup", "/brand/lune7-lockup.svg"],
    ["Lockup reversed", "/brand/lune7-lockup-reversed.svg"],
    ["App icon", "/brand/lune7-app-icon.svg"],
    ["Social preview", "/brand/lune7-social-preview.svg"],
  ];
  const colours: [string, string, string][] = [
    ["Deep Lune", "#063F2E", "Logo, balance card, selected pills"],
    ["Primary", "#0B6B45", "CTAs, links, active states"],
    ["Vivid", "#00A86B", "Accents, charts, logo tail"],
    ["Lime", "#B7F04A", "Sticker fills only — never text on white"],
    ["Mint", "#E7F6EE", "Tile fills and washes"],
    ["Ink", "#07150F", "Primary text"],
  ];
  return (
    <div>
      <nav className="landing-nav" aria-label="Main">
        <Link href="/" aria-label="Lune7 home"><Wordmark size={26} /></Link>
        <Link href="/sign-up" className="btn btn-sm">Create account</Link>
      </nav>
      <div className="section">
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <Mascot mood="celebrate" size={88} />
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <h2>The Lune7 brand</h2>
            <p style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Sticker tone="lime" rotate={-3}>Title case Lune7</Sticker>
              <Sticker tone="gold" rotate={2}>Green on white</Sticker>
              <Sticker tone="mint" rotate={-2}>Meet Lune ☾</Sticker>
            </p>
          </div>
        </div>
        <p className="section-sub">
          The numeral 7 is the mark: its top bar is a crescent moon, its diagonal sweeps
          down as a two-tone tail. The wordmark is title case <strong>Lune7</strong> — never all caps.
        </p>
        <div className="grid grid-2" style={{ marginBottom: 20 }}>
          <div className="card brand-lockup"><Wordmark size={52} /></div>
          <div className="card brand-lockup" style={{ background: "var(--deep)", borderColor: "transparent" }}>
            <Wordmark size={52} reversed />
          </div>
        </div>
        <div className="grid grid-3">
          {assets.map(([name, href], i) => (
            <a key={href} href={href} download className="card" style={{ color: "var(--ink)", display: "block", border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", background: PASTELS[i % 4] }}>
              <div style={{ height: 110, display: "grid", placeItems: "center", background: href.includes("reversed") || href.includes("white") || href.includes("icon") || href.includes("social") ? "var(--deep)" : "var(--wash)", borderRadius: 16, marginBottom: 14, overflow: "hidden" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={href} alt={`${name} preview`} style={{ maxHeight: 84, maxWidth: "86%" }} />
              </div>
              <strong>{name}</strong>
              <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>{href} · tap to download SVG</p>
            </a>
          ))}
        </div>
        <h2 style={{ marginTop: 56 }}>Colours — green on white</h2>
        <p className="section-sub">One warm accent maximum. Debits in ink, credits in green. No dot textures, no gradient speckle.</p>
        <div className="grid grid-3">
          {colours.map(([name, hex, use]) => (
            <div key={hex} className="card" style={{ border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
              <div style={{ height: 84, borderRadius: 22, background: hex, border: "2px solid var(--outline)", marginBottom: 14, position: "relative", overflow: "hidden" }} aria-hidden>
                <span style={{ position: "absolute", right: 6, bottom: -22, fontSize: 64, lineHeight: 1, color: "#fff", opacity: 0.35 }}>☾</span>
              </div>
              <strong>{name}</strong>
              <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>{hex} · {use}</p>
            </div>
          ))}
        </div>
        <div className="card card-mint" style={{ marginTop: 24, border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <Mascot mood="calm" size={72} />
          <p style={{ lineHeight: 1.7, flex: "1 1 260px", minWidth: 0 }}>
            <Mark size={22} /> Clear space around the mark equals the height of the crescent.
            Minimum size 16px. Lockup wordmarks are live text for preview — outline to paths
            before print or trademark filing. Full guidelines live in <code>docs/BRAND.md</code> in the repo.
          </p>
        </div>
      </div>
    </div>
  );
}
