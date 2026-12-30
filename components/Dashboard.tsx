"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAppState } from "./hooks";
import { Mascot, Sticker } from "./Mascot";
import { Amount, Banner, EmptyState, Field, PageHead, PinSheet, SlideToConfirm, TxRow, useCountdown } from "./ui";
import { money, ngn, parseAmount, usdFull } from "@/lib/format";
import { IS_MOCK, services, type Quote } from "@/lib/services";
import type { Currency } from "@/lib/domain";

/** Springy count-up toward the real balance; lands exactly on it. */
function useCountUp(target: number) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = target; setShown(target); return; }
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 650);
      const eased = 1 - Math.pow(1 - k, 3);
      const value = Math.round(start + (target - start) * eased);
      from.current = value;
      setShown(value);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

const AVATAR_FILLS = ["var(--pastel-1)", "var(--pastel-3)", "var(--pastel-gold)", "var(--pastel-2)"];

export function Dashboard() {
  const state = useAppState();
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [hidden, setHidden] = useState(false);
  const wallet = state.wallets.find((w) => w.currency === currency)!;
  const other = state.wallets.find((w) => w.currency !== currency)!;
  const unread = state.notifications.filter((n) => !n.read).length;
  const pending = state.transactions.filter((t) => t.status === "pending");
  const shownBalance = useCountUp(wallet.balanceMinor - wallet.heldMinor);

  return (
    <div>
      <header className="page-head" style={{ flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: "1 1 240px" }}>
          <span aria-hidden style={{ display: "grid", placeItems: "center", width: 68, height: 68, flex: "none", borderRadius: "58% 42% 55% 45% / 48% 56% 44% 52%", background: "var(--pastel-1)", border: "2px solid var(--outline)", boxShadow: "0 4px 0 rgba(6,63,46,.9)" }}>
            <Mascot mood="wave" size={56} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h1>Good day, {state.user?.firstName ?? "friend"} ☾</h1>
            <p>Your money, traceable at a glance.</p>
          </div>
        </div>
        <Link href="/app/notifications" className="btn btn-ghost btn-sm">♪ Notifications{unread ? ` (${unread})` : ""}</Link>
      </header>

      {state.security.frozen && <Banner tone="error">Your account is frozen. Money cannot move until you unfreeze it in <Link href="/app/security">Security centre</Link>.</Banner>}
      {pending.length > 0 && (
        <Banner>
          {pending.length} transaction{pending.length > 1 ? "s" : ""} still pending — we are watching {pending.length > 1 ? "them" : "it"} with the provider.{" "}
          <Link href={`/app/history/${pending[0].id}`} style={{ fontWeight: 700 }}>See live status →</Link>
        </Banner>
      )}

      <section className="balance-card" aria-label="Wallet balance">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, position: "relative", zIndex: 1 }}>
          <span className="balance-label">
            {currency === "NGN" ? "Naira wallet" : "USD wallet"}
            <button type="button" className="wallet-pill" onClick={() => setHidden(!hidden)} aria-label={hidden ? "Show balance" : "Hide balance"}>
              {hidden ? "Show" : "Hide"}
            </button>
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            {(["NGN", "USD"] as Currency[]).map((c) => (
              <button key={c} type="button" className={`wallet-pill${currency === c ? " active" : ""}`} onClick={() => setCurrency(c)} aria-pressed={currency === c}>{c}</button>
            ))}
          </span>
        </div>
        <div style={{ marginTop: 14, position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          {hidden ? <span className="amount" style={{ "--amt": "52px", color: "#fff" } as CSSProperties}>••••••</span>
            : <Amount minor={shownBalance} currency={currency} size={52} light />}
          <Sticker tone="lime" rotate={5}>Live status ✓</Sticker>
        </div>
        <p style={{ color: "#bfe6d2", fontSize: 14, marginTop: 8, position: "relative", zIndex: 1 }}>
          {wallet.heldMinor > 0 && <>Held for pending payments: {money(wallet.heldMinor, currency)} · </>}
          {other.currency} balance {money(other.balanceMinor, other.currency)}
          {currency === "NGN" && state.user && <> · Account {state.user.accountNumber}</>}
        </p>
        <div className="balance-actions">
          <Link href="/app/send" className="btn btn-lime">Send money ↗</Link>
          <Link href="/app/add-money" className="btn" style={{ background: "rgba(255,255,255,0.16)" }}>＋ Add money</Link>
          <Link href="/app/convert" className="btn" style={{ background: "rgba(255,255,255,0.16)" }}>⇄ Convert</Link>
        </div>
      </section>

      <section aria-label="Send again" style={{ marginTop: 22 }}>
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>Send again</h2>
          <Link href="/app/send">Send money →</Link>
        </div>
        <div className="people-row">
          <Link href="/app/send" className="person" aria-label="Send money to someone new">
            <span className="avatar-big" style={{ background: "var(--lime)" }} aria-hidden>＋</span>
            <span>New</span>
          </Link>
          {state.beneficiaries.slice(0, 8).map((b, i) => (
            <Link key={`${b.bank}-${b.account}`} href="/app/send" className="person" aria-label={`Send money to ${b.name}`}>
              <span className="avatar-big" style={{ background: AVATAR_FILLS[i % AVATAR_FILLS.length] }} aria-hidden>
                {b.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <span>{b.name.split(/\s+/)[0]}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-4" style={{ marginTop: 14 }}>
        <Link href="/app/bills" className="action-tile"><span aria-hidden style={{ position: "absolute", right: -10, bottom: -30, fontSize: 92, lineHeight: 1, color: "var(--deep)", opacity: 0.1, pointerEvents: "none" }}>⚡</span><span className="tile-icon">⚡</span>Pay bills<small>Airtime, data, electricity, cable</small></Link>
        <Link href="/app/cards" className="action-tile"><span aria-hidden style={{ position: "absolute", right: -10, bottom: -30, fontSize: 92, lineHeight: 1, color: "var(--deep)", opacity: 0.1, pointerEvents: "none" }}>▭</span><span className="tile-icon">▭</span>Dollar cards<small>{state.cards.length} purpose cards · {state.cards.filter((c) => c.frozen).length} frozen</small></Link>
        <Link href="/app/gift-cards" className="action-tile"><span aria-hidden style={{ position: "absolute", right: -10, bottom: -30, fontSize: 92, lineHeight: 1, color: "var(--deep)", opacity: 0.1, pointerEvents: "none" }}>▤</span><span className="tile-icon">▤</span>Gift cards<small>Buy or sell at locked rates</small></Link>
        <Link href="/app/pockets" className="action-tile"><span aria-hidden style={{ position: "absolute", right: -10, bottom: -30, fontSize: 92, lineHeight: 1, color: "var(--deep)", opacity: 0.1, pointerEvents: "none" }}>☾</span><span className="tile-icon">☾</span>Savings pockets<small>{state.pockets.length} goals in progress</small></Link>
      </div>

      <div className="grid grid-2" style={{ marginTop: 18, alignItems: "start" }}>
        <section className="card" aria-label="Recent transactions">
          <div className="section-title" style={{ marginTop: 0 }}>
            <h2>Recent activity</h2>
            <Link href="/app/history">See all →</Link>
          </div>
          {state.transactions.length === 0
            ? <EmptyState title="No transactions yet" body="Add money to your wallet and your first payment will appear here with its live status." action={<Link href="/app/add-money" className="btn btn-sm">Add money</Link>} />
            : state.transactions.slice(0, 6).map((tx) => <TxRow key={tx.id} tx={tx} />)}
        </section>

        <div className="grid" style={{ gap: 18 }}>
          <section className="card card-mint" aria-label="Subscriptions">
            <div className="section-title" style={{ marginTop: 0 }}>
              <h2>Renewing soon</h2>
              <Link href="/app/subscriptions">Manage →</Link>
            </div>
            {state.subscriptions.filter((s) => s.status === "active").slice(0, 3).map((s) => {
              const card = state.cards.find((c) => c.id === s.cardId);
              const short = card ? card.balanceMinor < s.amountMinor : false;
              return (
                <div key={s.id} className="kv">
                  <span>{s.name} · in {s.renewsInDays} days{short ? " · card short!" : ""}</span>
                  <span>{usdFull(s.amountMinor)}</span>
                </div>
              );
            })}
            {state.subscriptions.length === 0 && <p style={{ color: "var(--muted)" }}>No subscriptions tracked yet.</p>}
          </section>
          <section className="card" aria-label="Rewards and referrals" style={{ position: "relative", overflow: "hidden" }}>
            <span aria-hidden style={{ position: "absolute", right: 12, top: 10 }}><Mascot mood="celebrate" size={56} /></span>
            <div className="section-title" style={{ marginTop: 0 }}><h2>Rewards</h2><Link href="/app/rewards">Open →</Link></div>
            <p className="display-num" style={{ "--dn": "30px" } as CSSProperties}>{state.rewardsPoints.toLocaleString()} <span style={{ fontSize: 15, color: "var(--muted)", fontWeight: 600 }}>points</span></p>
            <p style={{ color: "var(--muted)", marginTop: 6, lineHeight: 1.55 }}>
              Invite friends with code <strong>{state.user?.referralCode}</strong> — ₦1,000 each after their KYC and first transaction.{" "}
              <Link href="/app/referrals" style={{ fontWeight: 700 }}>Referrals →</Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function AddMoney() {
  const state = useAppState();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const amountMinor = parseAmount(amount);

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };
  const deposit = async () => {
    setBusy(true); setError("");
    try {
      const tx = await services.wallets.simulateDeposit(amountMinor);
      setDone(`Credited ${ngn(amountMinor)} — reference ${tx.reference}.`);
      setAmount("");
    } catch (e) { setError(e instanceof Error ? e.message : "Deposit failed."); }
    finally { setBusy(false); }
  };
  const topUp = async () => {
    setBusy(true); setError("");
    try {
      const tx = await services.wallets.cardTopUp(amountMinor, cardNumber.replace(/\D/g, "").slice(-4));
      setDone(`Card top-up credited ${ngn(amountMinor)} — reference ${tx.reference}.`);
      setAmount("");
    } catch (e) { setError(e instanceof Error ? e.message : "Top-up failed."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title="Add money" sub="Transfer to your dedicated account number from any Nigerian bank — deposits credit once the bank confirms." />
      {done && <Banner tone="lime">{done} <button type="button" className="chip" onClick={() => router.push("/app/history")}>View history</button></Banner>}
      {error && <Banner tone="error">{error}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card" aria-label="Bank transfer">
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}><h2 style={{ fontSize: 20 }}>Bank transfer</h2><Sticker tone="mint" rotate={-3}>Your own account ✓</Sticker></div>
          <div className="kv"><span>Bank</span><span>Lune7 (partner bank)</span></div>
          <div className="kv"><span>Account number</span><span>{state.user?.accountNumber}</span></div>
          <div className="kv"><span>Account name</span><span>{state.user?.fullName}</span></div>
          <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 16 }} onClick={() => copy(state.user?.accountNumber ?? "")}>
            {copied ? "Copied ✓" : "Copy account number"}
          </button>
          {IS_MOCK && (
            <div style={{ marginTop: 22 }}>
              <Field label="Simulate a deposit (preview only)" hint="Stands in for a verified bank webhook crediting your wallet.">
                <input className="input input-amount" inputMode="decimal" placeholder="₦0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Deposit amount" />
              </Field>
              <div className="chip-row" style={{ marginBottom: 14 }}>
                {[10000, 50000, 100000, 250000].map((v) => (
                  <button key={v} type="button" className="chip" onClick={() => setAmount(String(v))}>{ngn(v * 100)}</button>
                ))}
              </div>
              <button type="button" className="btn btn-block" disabled={busy || amountMinor < 10000} onClick={deposit}>
                {busy ? "Crediting…" : amountMinor >= 10000 ? `Simulate ${ngn(amountMinor)} deposit` : "Enter at least ₦100"}
              </button>
            </div>
          )}
        </section>

        <section className="card" aria-label="Debit card top-up">
          <h2 style={{ fontSize: 20, marginBottom: 14 }}>Debit card top-up</h2>
          <Field label="Amount">
            <input className="input input-amount" inputMode="decimal" placeholder="₦0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Top-up amount" />
          </Field>
          <Field label="Card number" hint={IS_MOCK ? "Preview: any 16 digits. Never enter a real card here." : undefined}>
            <input className="input" inputMode="numeric" maxLength={19} value={cardNumber} placeholder="5060 0000 0000 0000"
              onChange={(e) => setCardNumber(e.target.value.replace(/[^\d]/g, "").replace(/(\d{4})(?=\d)/g, "$1 "))} />
          </Field>
          <div className="grid grid-keep-2">
            <Field label="Expiry"><input className="input" placeholder="MM/YY" maxLength={5} value={expiry}
              onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setExpiry(v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2, 4) : v); }} /></Field>
            <Field label="CVV"><input className="input" inputMode="numeric" maxLength={3} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))} placeholder="123" /></Field>
          </div>
          <button type="button" className="btn btn-block" disabled={busy || amountMinor < 10000 || cardNumber.replace(/\D/g, "").length !== 16 || expiry.length !== 5 || cvv.length !== 3} onClick={topUp}>
            {busy ? "Processing…" : "Top up wallet"}
          </button>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 12, lineHeight: 1.55 }}>
            Card details go to the payment provider, never to Lune7 servers.
          </p>
        </section>
      </div>
    </div>
  );
}

export function Wallets() {
  const state = useAppState();
  return (
    <div>
      <PageHead title="Wallets" sub="Naira for home, dollars for the world — held separately, converted only on a quote you accept."
        action={<Link href="/app/convert" className="btn btn-sm">⇄ Convert</Link>} />
      <div className="grid grid-2">
        {state.wallets.map((w) => (
          <section key={w.currency} className={w.currency === "NGN" ? "balance-card" : "card"} aria-label={`${w.currency} wallet`}>
            <div className={w.currency === "NGN" ? "balance-label" : ""} style={w.currency === "USD" ? { color: "var(--muted)", fontWeight: 650, fontSize: 14 } : undefined}>
              {w.currency === "NGN" ? "Naira wallet" : "USD wallet"}
            </div>
            <div style={{ marginTop: 12 }}>
              <Amount minor={w.balanceMinor - w.heldMinor} currency={w.currency} size={44} light={w.currency === "NGN"} />
            </div>
            <p style={{ marginTop: 10, fontSize: 14, color: w.currency === "NGN" ? "#bfe6d2" : "var(--muted)", lineHeight: 1.6 }}>
              {w.currency === "NGN"
                ? <>Account {state.user?.accountNumber} · Lune7 (partner bank){w.heldMinor > 0 && <><br />Held for pending: {money(w.heldMinor, "NGN")}</>}</>
                : <>Funds your dollar cards and USD pockets. Convert from naira on a locked quote.</>}
            </p>
            <div className="balance-actions">
              {w.currency === "NGN"
                ? <><Link href="/app/add-money" className="btn btn-lime btn-sm">＋ Add money</Link><Link href="/app/send" className="btn btn-sm" style={{ background: "rgba(255,255,255,0.16)" }}>Send ↗</Link></>
                : <><Link href="/app/convert" className="btn btn-sm">Convert NGN → USD</Link><Link href="/app/cards" className="btn btn-ghost btn-sm">My cards</Link></>}
            </div>
          </section>
        ))}
      </div>
      <section className="card" style={{ marginTop: 18 }} aria-label="Wallet activity">
        <div className="section-title" style={{ marginTop: 0 }}><h2>Wallet activity</h2><Link href="/app/history">See all →</Link></div>
        {state.transactions.slice(0, 5).map((tx) => <TxRow key={tx.id} tx={tx} />)}
      </section>
    </div>
  );
}

export function Convert() {
  const state = useAppState();
  const router = useRouter();
  const [from, setFrom] = useState<Currency>("NGN");
  const to: Currency = from === "NGN" ? "USD" : "NGN";
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const left = useCountdown(quote?.expiresAt ?? null);
  const amountMinor = parseAmount(amount);
  const fromWallet = state.wallets.find((w) => w.currency === from)!;

  const getQuote = async () => {
    setBusy(true); setError("");
    try { setQuote(await services.fx.quote(from, to, amountMinor)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not get a quote."); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    if (!quote) return;
    setBusy(true); setError("");
    try {
      const tx = await services.fx.convert(quote.id, pin);
      router.push(`/app/history/${tx.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
      setPinOpen(false);
      if (e instanceof Error && e.message.includes("expired")) setQuote(null);
    } finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Convert money" sub="Rate, fee and total are pinned in a quote that expires — the number you confirm is the number you get." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <div className="chip-row" role="group" aria-label="Direction" style={{ marginBottom: 18 }}>
          <button type="button" className={`chip${from === "NGN" ? " active" : ""}`} onClick={() => { setFrom("NGN"); setQuote(null); }}>NGN → USD</button>
          <button type="button" className={`chip${from === "USD" ? " active" : ""}`} onClick={() => { setFrom("USD"); setQuote(null); }}>USD → NGN</button>
        </div>
        <Field label={`You send (${from})`} hint={`Available: ${money(fromWallet.balanceMinor - fromWallet.heldMinor, from)}`}>
          <input className="input input-amount" inputMode="decimal" placeholder={from === "NGN" ? "₦0" : "$0"} value={amount}
            onChange={(e) => { setAmount(e.target.value); setQuote(null); }} aria-label="Amount to convert" />
        </Field>
        {!quote ? (
          <button type="button" className="btn btn-block" disabled={busy || amountMinor <= 0} onClick={getQuote}>
            {busy ? "Getting rate…" : amountMinor <= 0 ? "Type an amount" : "Get a locked quote"}
          </button>
        ) : (
          <>
            <div style={{ marginBottom: 12 }}><Sticker tone="gold" rotate={-3}>Locked quote ✓</Sticker></div>
            <div className="card card-mint" style={{ boxShadow: "none" }}>
              <div className="kv"><span>You send</span><span>{money(quote.fromMinor, quote.from)}</span></div>
              <div className="kv"><span>Fee (0.4%, inside quote)</span><span>{money(quote.feeMinor, quote.from)}</span></div>
              <div className="kv"><span>Rate</span><span>₦{quote.rate.toLocaleString("en-NG", { minimumFractionDigits: 2 })}/$</span></div>
              <div className="kv"><span>You receive</span><span style={{ fontSize: 20 }}>{money(quote.toMinor, quote.to)}</span></div>
              <div className="kv"><span>Quote expires in</span><span aria-live="polite">{left > 0 ? `${left}s` : "expired"}</span></div>
            </div>
            {left > 0 ? (
              <div style={{ marginTop: 18 }}>
                <SlideToConfirm label={`Slide to convert ${money(quote.fromMinor, quote.from)}`} busy={busy} onConfirm={() => setPinOpen(true)} />
              </div>
            ) : (
              <button type="button" className="btn btn-block" style={{ marginTop: 18 }} onClick={getQuote}>Quote expired — get a fresh rate</button>
            )}
          </>
        )}
      </section>
      <PinSheet open={pinOpen} sub={quote ? `Converting ${money(quote.fromMinor, quote.from)} to ${money(quote.toMinor, quote.to)} at ₦${quote.rate.toLocaleString()}/$.` : undefined}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}
