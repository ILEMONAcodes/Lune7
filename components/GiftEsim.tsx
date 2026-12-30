"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type CSSProperties } from "react";
import { useAppState } from "./hooks";
import { Banner, EmptyState, Field, PageHead, PinSheet, ProgressBar, StatusPill, Toggle, useCountdown } from "./ui";
import { dateTime, money, ngn, parseAmount, usdFull } from "@/lib/format";
import { ESIM_DESTINATIONS, GIFT_BRANDS } from "@/lib/domain";
import { services } from "@/lib/services";
import { Mascot, Sticker } from "./Mascot";

const BRAND_GLYPH: Record<string, string> = {
  Apple: "A", Amazon: "a", Steam: "◉", PlayStation: "△", Netflix: "N",
  Xbox: "X", "Google Play": "▶", Sephora: "S",
};
const DEST_GLYPH: Record<string, string> = { GB: "♛", US: "★", AE: "☾", GH: "✦", ZA: "◆", CA: "❄" };
const STICKER_TONES = ["lime", "gold", "mint", "deep"] as const;

export function GiftCardsHub() {
  const state = useAppState();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(GIFT_BRANDS.map((b) => b.category))];
  const brands = GIFT_BRANDS.filter((b) =>
    (category === "All" || b.category === category) && b.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <PageHead title="Gift cards" sub="Buy codes only you can reveal, or sell at a locked rate with a clear review timeline."
        action={<div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/app/gift-cards/my" className="btn btn-ghost btn-sm">My gift cards ({state.giftCards.filter((g) => g.status === "active").length})</Link>
          <Link href="/app/gift-cards/sell" className="btn btn-sm">Sell a gift card</Link>
        </div>} />
      <div className="card card-mint" style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18, border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
        <Mascot mood="coin" size={72} />
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <p className="sentence-head" style={{ fontSize: "clamp(19px,5vw,26px)" }}>Pick a brand, <span className="blank">lock the rate</span></p>
          <p style={{ color: "#3E5B4C", marginTop: 4, lineHeight: 1.5 }}>Codes stay hidden until your PIN says otherwise.</p>
        </div>
        <Sticker tone="gold" rotate={4}>PIN-gated reveal</Sticker>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <input className="input" style={{ flex: "1 1 220px" }}
          placeholder="Search brands" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search gift card brands" />
        <div className="chip-row" role="group" aria-label="Filter by category">
          {categories.map((c) => <button key={c} type="button" className={`chip${category === c ? " active" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
      </div>
      {brands.length === 0
        ? <EmptyState title="No brands match" body="Try another search or category." />
        : (
          <div className="grid grid-4">
            {brands.map((b, i) => (
              <Link key={b.name} href={`/app/gift-cards/buy?brand=${encodeURIComponent(b.name)}`} className="action-tile" aria-label={`Buy ${b.name} gift card`} style={{ minHeight: 168 }}>
                <span aria-hidden style={{ position: "absolute", right: -6, bottom: -34, fontSize: 110, lineHeight: 1, fontWeight: 900, color: b.colour, opacity: 0.14, pointerEvents: "none" }}>{BRAND_GLYPH[b.name] ?? b.name[0]}</span>
                <span className="tile-icon" style={{ background: b.colour, color: "#fff", width: "clamp(48px,13vw,64px)", height: "clamp(48px,13vw,64px)", borderRadius: 20, fontSize: "clamp(24px,7vw,32px)", fontWeight: 900 }} aria-hidden>{BRAND_GLYPH[b.name] ?? b.name[0]}</span>
                <span style={{ fontSize: 18 }}>{b.name}</span>
                <small>{b.country} · {b.category}<br />Buy rate ₦{b.rate.toLocaleString()}/$</small>
                <span style={{ marginTop: "auto" }}><Sticker tone={STICKER_TONES[i % 4]} rotate={i % 2 ? 3 : -4}>{b.category}</Sticker></span>
              </Link>
            ))}
          </div>
        )}
      {state.trades.length > 0 && (
        <section className="card" style={{ marginTop: 22 }} aria-label="Your gift card sales">
          <div className="section-title" style={{ marginTop: 0 }}><h2>Your sales</h2><Link href="/app/rates">Live rates →</Link></div>
          {state.trades.map((t) => (
            <Link key={t.id} href={`/app/gift-cards/trades/${t.id}`} className="tx-row">
              <span className="tx-icon credit" aria-hidden>{BRAND_GLYPH[t.brand] ?? "▤"}</span>
              <span className="tx-main">
                <span className="tx-title">{t.brand} ${t.faceMinor / 100}</span>
                <span className="tx-detail">{t.reference} · {dateTime(t.createdAt)}</span>
              </span>
              <span className="tx-side">
                <span className="tx-amount">{money(t.payoutMinor, "NGN")}</span>
                <StatusPill status={t.status} />
              </span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}

export function GiftBuy({ initialBrand }: { initialBrand?: string }) {
  const router = useRouter();
  const [brand, setBrand] = useState(GIFT_BRANDS.some((b) => b.name === initialBrand) ? initialBrand! : "Apple");
  const [face, setFace] = useState(25);
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const b = GIFT_BRANDS.find((x) => x.name === brand)!;
  const faceMinor = custom ? parseAmount(custom) : face * 100;
  const costMinor = Math.round((faceMinor / 100) * b.rate * 100);

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const id = await services.giftCards.buy({ brand, faceMinor, pin });
      router.push(`/app/gift-cards/my?reveal=${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Buy a gift card" sub="The code is encrypted and revealed only to you, after your PIN." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
          <span className="tile-icon" aria-hidden style={{ width: 72, height: 72, borderRadius: 24, display: "grid", placeItems: "center", background: b.colour, color: "#fff", border: "2.5px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", fontSize: 36, fontWeight: 900 }}>{BRAND_GLYPH[b.name] ?? b.name[0]}</span>
          <div style={{ flex: "1 1 180px", minWidth: 0 }}>
            <p className="sentence-head" style={{ fontSize: "clamp(20px,5.5vw,27px)" }}>I want <span className="blank">{usdFull(faceMinor)}</span> of {brand}</p>
            <p style={{ color: "var(--muted)", marginTop: 4 }}>{b.country} · {b.category} · ₦{b.rate.toLocaleString()}/$</p>
          </div>
          <Mascot mood="calm" size={64} />
        </div>
        <Field label="Brand">
          <select className="input" value={brand} onChange={(e) => setBrand(e.target.value)}>
            {GIFT_BRANDS.map((x) => <option key={x.name} value={x.name}>{x.name} ({x.country}) — ₦{x.rate.toLocaleString()}/$</option>)}
          </select>
        </Field>
        <Field label="Value (USD)">
          <div className="chip-row">
            {[10, 25, 50, 100, 200].map((v) => (
              <button key={v} type="button" className={`chip${!custom && face === v ? " active" : ""}`} aria-pressed={!custom && face === v}
                onClick={() => { setFace(v); setCustom(""); }}>${v}</button>
            ))}
          </div>
        </Field>
        <Field label="Or a custom amount ($)">
          <input className="input" inputMode="decimal" placeholder="e.g. 75" value={custom} onChange={(e) => setCustom(e.target.value)} />
        </Field>
        <div className="card card-mint" style={{ border: "2px solid var(--outline)", boxShadow: "0 4px 0 rgba(6,63,46,.9)", marginBottom: 16, position: "relative" }}>
          <span style={{ position: "absolute", top: -14, right: 14 }}><Sticker tone="lime" rotate={3}>You pay {ngn(costMinor)}</Sticker></span>
          <div className="kv"><span>Card value</span><span>{usdFull(faceMinor)} · {b.country}</span></div>
          <div className="kv"><span>Rate</span><span>₦{b.rate.toLocaleString()}/$</span></div>
          <div className="kv"><span>You pay</span><span>{money(costMinor, "NGN")}</span></div>
        </div>
        <button type="button" className="btn btn-block" disabled={faceMinor < 500} onClick={() => setPinOpen(true)}>
          {faceMinor < 500 ? "Minimum $5" : `Buy ${brand} ${usdFull(faceMinor)} · ${ngn(costMinor)}`}
        </button>
      </section>
      <PinSheet open={pinOpen} sub={`Buying a ${brand} gift card worth ${usdFull(faceMinor)} for ${money(costMinor, "NGN")}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function MyGiftCards({ revealId }: { revealId?: string }) {
  const state = useAppState();
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [pinFor, setPinFor] = useState<string | null>(revealId ?? null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");

  const reveal = async (pin: string) => {
    if (!pinFor) return;
    setBusy(true); setError("");
    try {
      const code = await services.giftCards.reveal(pinFor, pin);
      setRevealed((r) => ({ ...r, [pinFor]: code }));
      setPinFor(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not reveal that code."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title="My gift cards" sub="Codes stay hidden until you enter your PIN — screenshots cannot leak what is not on screen."
        action={<Link href="/app/gift-cards" className="btn btn-sm">Buy another</Link>} />
      {state.giftCards.length === 0 ? (
        <EmptyState title="No gift cards yet" body="Buy your first card and its code will live here, PIN-gated." action={<Link href="/app/gift-cards" className="btn btn-sm">Browse brands</Link>} />
      ) : (
        <div className="grid grid-2">
          {state.giftCards.map((g) => (
            <section key={g.id} className="card" aria-label={`${g.brand} gift card`} style={{ border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", position: "relative", overflow: "hidden" }}>
              <span aria-hidden style={{ position: "absolute", right: -4, top: -30, fontSize: 120, lineHeight: 1, fontWeight: 900, color: "var(--primary)", opacity: 0.1, pointerEvents: "none" }}>{BRAND_GLYPH[g.brand] ?? "▤"}</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ fontSize: 20 }}>{g.brand}</h2>
                  <p style={{ color: "var(--muted)", marginTop: 4 }}>{g.country} · bought {dateTime(g.boughtAt)}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 24, fontWeight: 800 }}>{usdFull(g.faceMinor)}</p>
                  <StatusPill status={g.status} />
                </div>
              </div>
              <div className="card card-mint" style={{ border: "2px dashed var(--primary)", boxShadow: "none", textAlign: "center", margin: "16px 0", position: "relative" }}>
                {revealed[g.id] ? (
                  <>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Mascot mood="celebrate" size={72} /></div>
                    <Sticker tone="lime" rotate={-3}>Only you can see this</Sticker>
                    <p style={{ fontSize: "clamp(17px,5vw,22px)", fontWeight: 900, letterSpacing: "0.06em", fontVariantNumeric: "tabular-nums", marginTop: 10, overflowWrap: "anywhere" }}>{revealed[g.id]}</p>
                  </>
                ) : (
                  <>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Mascot mood="sleep" size={64} /></div>
                    <p style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0.2em", color: "var(--muted)" }}>••••-••••-••••</p>
                    <p style={{ color: "#3E5B4C", fontSize: 13.5, marginTop: 6, fontWeight: 650 }}>Sleeping until your PIN wakes it</p>
                  </>
                )}
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {!revealed[g.id] && <button type="button" className="btn btn-sm" onClick={() => setPinFor(g.id)}>Reveal with PIN</button>}
                {revealed[g.id] && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={async () => {
                    try { await navigator.clipboard.writeText(revealed[g.id]); setCopied(g.id); } catch { /* blocked */ }
                  }}>{copied === g.id ? "Copied ✓" : "Copy code"}</button>
                )}
                {g.status === "active" && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => services.giftCards.markRedeemed(g.id)}>Mark redeemed</button>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
      <PinSheet open={!!pinFor} title="Reveal gift card code" sub="Only you can reveal this code."
        busy={busy} error={error} onClose={() => setPinFor(null)} onSubmit={reveal} />
    </div>
  );
}

export function GiftSell() {
  const router = useRouter();
  const [brand, setBrand] = useState("Amazon");
  const [face, setFace] = useState("50");
  const [code, setCode] = useState("");
  const [quote, setQuote] = useState<{ rate: number; payoutMinor: number; expiresAt: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const left = useCountdown(quote?.expiresAt ?? null);
  const faceMinor = parseAmount(face);

  const getQuote = async () => {
    setBusy(true); setError("");
    try { setQuote(await services.giftCards.sellQuote(brand, faceMinor)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not price that card."); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    if (!quote) return;
    setBusy(true); setError("");
    try {
      const id = await services.giftCards.sell({ brand, faceMinor, code, rate: quote.rate, pin });
      router.push(`/app/gift-cards/trades/${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Sale failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Sell a gift card" sub="The rate locks while you submit. A reviewer verifies the code — approval pays straight into your naira wallet." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
          <Mascot mood="coin" size={68} />
          <p className="sentence-head" style={{ flex: "1 1 200px", minWidth: 0, fontSize: "clamp(20px,5.5vw,27px)" }}>Sell my <span className="blank">{brand}</span> card, fairly</p>
          <Sticker tone="mint" rotate={3}>Review timeline shown</Sticker>
        </div>
        <Field label="Brand">
          <select className="input" value={brand} onChange={(e) => { setBrand(e.target.value); setQuote(null); }}>
            {GIFT_BRANDS.map((x) => <option key={x.name} value={x.name}>{x.name} ({x.country})</option>)}
          </select>
        </Field>
        <Field label="Card value (USD)">
          <input className="input input-amount" inputMode="decimal" placeholder="$0" value={face}
            onChange={(e) => { setFace(e.target.value); setQuote(null); }} aria-label="Gift card value in dollars" />
        </Field>
        {!quote ? (
          <button type="button" className="btn btn-block" disabled={busy || faceMinor < 1000} onClick={getQuote}>
            {busy ? "Pricing…" : faceMinor < 1000 ? "Minimum $10" : "Get a locked rate"}
          </button>
        ) : (
          <>
            <div className="card card-mint" style={{ border: "2px solid var(--outline)", boxShadow: "0 4px 0 rgba(6,63,46,.9)", marginBottom: 16, position: "relative" }}>
              <span style={{ position: "absolute", top: -15, right: 12 }} aria-live="polite">
                <Sticker tone={left > 0 ? "lime" : "gold"} rotate={left > 0 ? -3 : 3}>{left > 0 ? `Locked · ${left}s left` : "Rate expired"}</Sticker>
              </span>
              <div className="kv"><span>Locked rate</span><span>₦{quote.rate.toLocaleString()}/$</span></div>
              <div className="kv"><span>You receive on approval</span><span style={{ fontSize: 19 }}>{money(quote.payoutMinor, "NGN")}</span></div>
              <div className="kv"><span>Rate locked for</span><span aria-live="polite">{left > 0 ? `${left}s` : "expired"}</span></div>
            </div>
            <Field label="Gift card code" hint="Duplicate codes are rejected. In this preview, codes containing BAD are rejected by the reviewer so you can see that path.">
              <input className="input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" />
            </Field>
            {left > 0 ? (
              <button type="button" className="btn btn-block" disabled={code.trim().length < 8} onClick={() => setPinOpen(true)}>
                {code.trim().length < 8 ? "Enter the full code" : `Submit for review · ${money(quote.payoutMinor, "NGN")}`}
              </button>
            ) : (
              <button type="button" className="btn btn-block" onClick={getQuote}>Rate expired — lock a fresh one</button>
            )}
            <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 14, lineHeight: 1.6 }}>
              First-time and high-value sales may be held for extra review. If a code cannot be
              verified, you get the reason — never a silent rejection.
            </p>
          </>
        )}
      </section>
      <PinSheet open={pinOpen} sub={quote ? `Selling a ${brand} card worth ${usdFull(faceMinor)} for ${money(quote.payoutMinor, "NGN")} on approval.` : undefined}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function TradeDetail({ id }: { id: string }) {
  const state = useAppState();
  const trade = state.trades.find((t) => t.id === id);
  if (!trade) return <EmptyState title="Trade not found" body="This sale may belong to another account." action={<Link href="/app/gift-cards" className="btn btn-sm">Back to gift cards</Link>} />;

  const steps = [
    { label: "Code submitted", done: true },
    { label: "Reviewer verifying with issuer", done: trade.status !== "in-review" },
    { label: trade.status === "rejected" ? "Rejected with reason" : "Approved", done: trade.status === "approved" || trade.status === "paid" || trade.status === "rejected" },
    { label: "Paid to naira wallet", done: trade.status === "paid" },
  ];
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title={`${trade.brand} gift card sale`} action={<Link href="/app/gift-cards" className="btn btn-ghost btn-sm">← Gift cards</Link>} />
      <section className="card">
        <div style={{ textAlign: "center", paddingBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <Mascot mood={trade.status === "paid" ? "celebrate" : trade.status === "rejected" ? "sleep" : "calm"} size={84} />
          </div>
          <Sticker tone={trade.status === "paid" ? "lime" : trade.status === "rejected" ? "gold" : "mint"} rotate={-3}>
            {trade.status === "paid" ? "Paid ✓" : trade.status === "rejected" ? "Reason given, never silent" : "Locked rate honoured"}
          </Sticker>
          <p className="display-num" style={{ "--dn": "40px", marginTop: 14 } as CSSProperties}>{money(trade.payoutMinor, "NGN")}</p>
          <p style={{ color: "var(--muted)", marginTop: 6 }}>${trade.faceMinor / 100} at locked ₦{trade.rate.toLocaleString()}/$</p>
          <div style={{ marginTop: 12 }}><StatusPill status={trade.status} /></div>
          {trade.status === "in-review" && <Banner>A reviewer is verifying this code. Most trades finish within minutes — we will notify you either way.</Banner>}
          {trade.status === "rejected" && <Banner tone="error">{trade.reason}</Banner>}
          {trade.status === "paid" && <Banner tone="lime">Paid into your naira wallet ✓</Banner>}
        </div>
        <div className="kv"><span>Reference</span><span>{trade.reference}</span></div>
        <div className="kv"><span>Code ending</span><span>····{trade.codeLast4}</span></div>
        <div className="kv"><span>Submitted</span><span>{dateTime(trade.createdAt)}</span></div>
        <h3 style={{ margin: "24px 0 16px", fontSize: 17 }}>Trade timeline</h3>
        <div className="timeline">
          {steps.map((s) => (
            <div key={s.label} className={`tl-item${s.done ? " done" : ""}`}>
              <span className="tl-dot" aria-hidden>{s.done ? "✓" : "…"}</span>
              <div><h4>{s.label}</h4></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Rates() {
  const state = useAppState();
  const [tick, setTick] = useState(0);
  const [direction, setDirection] = useState<"above" | "below">("above");
  const [rate, setRate] = useState("");
  const [error, setError] = useState("");
  const base = services.fx.rate() || 1650.25;
  const live = useMemo(() => base + Math.sin(tick / 3) * 2.4, [base, tick]);

  return (
    <div>
      <PageHead title="Live rates & alerts" sub="The same rate family behind conversions and gift cards — set an alert and we will tell you when it crosses."
        action={<button type="button" className="btn btn-ghost btn-sm" onClick={() => setTick((t) => t + 1)}>↻ Refresh rate</button>} />
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="balance-card" aria-label="USD NGN rate">
          <span className="balance-sticker"><Sticker tone="lime" rotate={4}>Live-ish preview</Sticker></span>
          <div className="balance-label">USD / NGN · indicative preview rate</div>
          <p className="display-num" style={{ "--dn": "52px", marginTop: 12, fontVariantNumeric: "tabular-nums" } as CSSProperties}>
            ₦{live.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
            <Mascot mood="coin" size={64} />
            <p style={{ color: "#bfe6d2", flex: "1 1 180px", lineHeight: 1.55 }}>Conversions lock this rate inside an expiring quote, fee included.</p>
          </div>
          <div className="balance-actions">
            <Link href="/app/convert" className="btn btn-lime btn-sm">Convert now ⇄</Link>
            <Link href="/app/gift-cards/sell" className="btn btn-sm" style={{ background: "rgba(255,255,255,0.16)" }}>Sell a gift card</Link>
          </div>
        </section>
        <section className="card" aria-label="Gift card buy rates">
          <h2 style={{ fontSize: 19, marginBottom: 12 }}>Gift card buy rates</h2>
          {GIFT_BRANDS.map((b, i) => (
            <div key={b.name} className="kv">
              <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <span className="tx-icon" aria-hidden style={{ width: 40, height: 40, borderRadius: 14, fontSize: 18, background: i % 3 === 1 ? "var(--lime)" : i % 3 === 2 ? "var(--pastel-gold)" : "var(--pastel-1)" }}>{BRAND_GLYPH[b.name] ?? b.name[0]}</span>
                <span>{b.name} ({b.country})</span>
              </span>
              <span>₦{b.rate.toLocaleString()}/$</span>
            </div>
          ))}
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }} aria-label="Rate alerts">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <h2 style={{ fontSize: 19 }}>Rate alerts</h2>
          <Sticker tone="gold" rotate={-3}>We tap you when it crosses</Sticker>
        </div>
        {error && <Banner tone="error">{error}</Banner>}
        {state.rateAlerts.length === 0 && <p style={{ color: "var(--muted)", marginBottom: 14 }}>No alerts yet.</p>}
        {state.rateAlerts.map((a) => (
          <div key={a.id} className="kv" style={{ background: a.active ? "var(--pastel-1)" : "var(--wash)", border: "2px solid var(--outline)", borderRadius: 20, padding: "12px 14px", marginBottom: 10, boxShadow: "0 3px 0 rgba(6,63,46,.9)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", color: "var(--ink)", fontWeight: 650 }}>
              <Sticker tone={a.direction === "above" ? "lime" : "mint"} rotate={-2}>{a.direction === "above" ? "↗ above" : "↘ below"}</Sticker>
              <span>USD/NGN {a.direction} ₦{a.rate.toLocaleString()} {a.active && live > a.rate && a.direction === "above" ? "· triggered ✓" : ""}</span>
            </span>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Toggle label={`Alert ${a.direction} ${a.rate}`} checked={a.active} onChange={() => services.account.toggleRateAlert(a.id)} />
              <button type="button" className="chip" onClick={() => services.account.deleteRateAlert(a.id)}>Delete</button>
            </span>
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18, alignItems: "end" }}>
          <Field label="Alert me when USD/NGN is">
            <select className="input" value={direction} onChange={(e) => setDirection(e.target.value as "above" | "below")} style={{ width: "auto" }}>
              <option value="above">Above</option>
              <option value="below">Below</option>
            </select>
          </Field>
          <Field label="Rate (₦)">
            <input className="input" inputMode="decimal" placeholder="1700" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: 160 }} />
          </Field>
          <button type="button" className="btn" style={{ marginBottom: 16 }} disabled={!Number(rate)}
            onClick={async () => {
              setError("");
              try { await services.account.addRateAlert({ direction, rate: Number(rate) }); setRate(""); }
              catch (e) { setError(e instanceof Error ? e.message : "Could not set that alert."); }
            }}>
            Set alert
          </button>
        </div>
      </section>
    </div>
  );
}

export function EsimStore() {
  const state = useAppState();
  const [query, setQuery] = useState("");
  const dests = ESIM_DESTINATIONS.filter((d) => d.country.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <PageHead title="eSIM store" sub="Data ready before you land. We check your phone supports eSIM before you pay — not after." />
      <div className="card card-mint" style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18, border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
        <Mascot mood="wave" size={72} />
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <p className="sentence-head" style={{ fontSize: "clamp(19px,5vw,26px)" }}>Land with <span className="blank">data already on</span></p>
          <p style={{ color: "#3E5B4C", marginTop: 4, lineHeight: 1.5 }}>Compatibility checked before you pay — not after.</p>
        </div>
        <Sticker tone="lime" rotate={-4}>No airport SIM queue</Sticker>
      </div>
      {state.esims.length > 0 && (
        <section className="card" style={{ marginBottom: 20 }} aria-label="My eSIMs">
          <h2 style={{ fontSize: 19, marginBottom: 8 }}>My eSIMs</h2>
          {state.esims.map((e) => (
            <Link key={e.id} href={`/app/esim/${e.id}`} className="tx-row">
              <span className="tx-icon credit" aria-hidden>◉</span>
              <span className="tx-main">
                <span className="tx-title">{e.country} · {e.plan}</span>
                <span className="tx-detail">{Math.round(e.dataUsedMb / 102.4) / 10}GB of {Math.round(e.dataTotalMb / 102.4) / 10}GB used</span>
              </span>
              <StatusPill status={e.status} />
            </Link>
          ))}
        </section>
      )}
      <input className="input" style={{ marginBottom: 18 }}
        placeholder="Search destinations" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search eSIM destinations" />
      {dests.length === 0
        ? <EmptyState title="No destinations match" body="Try another country — new destinations are added regularly." />
        : (
          <div className="grid grid-3">
            {dests.map((d, i) => (
              <Link key={d.code} href={`/app/esim/buy?country=${encodeURIComponent(d.country)}`} className="action-tile" aria-label={`Buy eSIM for ${d.country}`} style={{ minHeight: 172 }}>
                <span aria-hidden style={{ position: "absolute", right: -4, bottom: -38, fontSize: 118, lineHeight: 1, fontWeight: 900, color: "var(--primary)", opacity: 0.13, pointerEvents: "none" }}>{DEST_GLYPH[d.code] ?? d.code}</span>
                <span className="tile-icon" aria-hidden style={{ width: "clamp(52px,14vw,68px)", height: "clamp(52px,14vw,68px)", borderRadius: 22, fontSize: "clamp(24px,7vw,34px)", fontWeight: 900 }}>{DEST_GLYPH[d.code] ?? d.code}</span>
                <span style={{ fontSize: 18 }}>{d.country}</span>
                <small>{d.code} · From {money(d.fromMinor, "NGN")}<br />{d.plans[0].label}</small>
                <span style={{ marginTop: "auto" }}><Sticker tone={STICKER_TONES[i % 4]} rotate={i % 2 ? 3 : -4}>from {money(d.fromMinor, "NGN")}</Sticker></span>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}

export function EsimBuy({ initialCountry }: { initialCountry?: string }) {
  const router = useRouter();
  const [country, setCountry] = useState(ESIM_DESTINATIONS.some((d) => d.country === initialCountry) ? initialCountry! : ESIM_DESTINATIONS[0].country);
  const dest = ESIM_DESTINATIONS.find((d) => d.country === country)!;
  const [planLabel, setPlanLabel] = useState(dest.plans[0].label);
  const [device, setDevice] = useState("");
  const [compat, setCompat] = useState<{ compatible: boolean; reason: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const plan = dest.plans.find((p) => p.label === planLabel) ?? dest.plans[0];

  const check = async () => {
    setBusy(true); setError("");
    try { setCompat(await services.esim.checkCompatibility(device)); }
    catch (e) { setError(e instanceof Error ? e.message : "Compatibility check failed."); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const id = await services.esim.buy({ country, planLabel: plan.label, pin });
      router.push(`/app/esim/${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Buy an eSIM" sub="Compatibility first, payment second — in that order, always." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18 }}>
          <span aria-hidden style={{ width: 72, height: 72, borderRadius: 24, display: "grid", placeItems: "center", background: "var(--pastel-gold)", border: "2.5px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", fontSize: 38, fontWeight: 900, color: "var(--deep)" }}>{DEST_GLYPH[dest.code] ?? dest.code}</span>
          <div style={{ flex: "1 1 180px", minWidth: 0 }}>
            <p className="sentence-head" style={{ fontSize: "clamp(20px,5.5vw,27px)" }}>Data for <span className="blank">{country}</span>, please</p>
            <p style={{ color: "var(--muted)", marginTop: 4 }}>{plan.label} · {money(plan.priceMinor, "NGN")}</p>
          </div>
          <Mascot mood="wave" size={64} />
        </div>
        <Field label="Destination">
          <select className="input" value={country} onChange={(e) => {
            setCountry(e.target.value);
            setPlanLabel(ESIM_DESTINATIONS.find((d) => d.country === e.target.value)!.plans[0].label);
          }}>
            {ESIM_DESTINATIONS.map((d) => <option key={d.code}>{d.country}</option>)}
          </select>
        </Field>
        <Field label="Plan">
          <div className="grid grid-keep-2">
            {dest.plans.map((p) => (
              <button key={p.label} type="button" className="action-tile" aria-pressed={planLabel === p.label}
                style={planLabel === p.label ? { outline: "3px solid var(--vivid)", outlineOffset: 2 } : undefined} onClick={() => setPlanLabel(p.label)}>
                <span aria-hidden style={{ fontSize: 30, lineHeight: 1 }}>◉</span>
                {p.label}
                <small>{money(p.priceMinor, "NGN")}</small>
                {planLabel === p.label && <span><Sticker tone="lime" rotate={-3}>Chosen ✓</Sticker></span>}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Your phone model" hint="e.g. iPhone 15, Galaxy S24, Pixel 8. Older models like iPhone X do not support eSIM.">
          <input className="input" value={device} onChange={(e) => { setDevice(e.target.value); setCompat(null); }} placeholder="iPhone 15" />
        </Field>
        {compat && <Banner tone={compat.compatible ? "lime" : "error"}>{compat.compatible ? "✓ " : ""}{compat.reason}</Banner>}
        {!compat?.compatible ? (
          <button type="button" className="btn btn-block" disabled={busy || device.trim().length < 3} onClick={check}>
            {busy ? "Checking…" : "Check compatibility →"}
          </button>
        ) : (
          <button type="button" className="btn btn-block" onClick={() => setPinOpen(true)}>
            Buy {country} {plan.label} · {money(plan.priceMinor, "NGN")}
          </button>
        )}
      </section>
      <PinSheet open={pinOpen} sub={`${country} eSIM, ${plan.label}, for ${money(plan.priceMinor, "NGN")}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

function QrPattern({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 0;
    return Array.from({ length: 225 }, (_, i) => {
      h = (h * 31 + seed.charCodeAt(i % seed.length) + i) >>> 0;
      const row = Math.floor(i / 15), col = i % 15;
      const corner = (row < 4 && col < 4) || (row < 4 && col > 10) || (row > 10 && col < 4);
      return corner ? (row % 3 !== 1 || col % 3 !== 1) : h % 2 === 0;
    });
  }, [seed]);
  return (
    <div className="qr" role="img" aria-label="eSIM installation QR code">
      {cells.map((on, i) => <i key={i} className={on ? "" : "off"} />)}
    </div>
  );
}

export function EsimDetail({ id }: { id: string }) {
  const state = useAppState();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const esim = state.esims.find((e) => e.id === id);
  if (!esim) return <EmptyState title="eSIM not found" body="This eSIM may belong to another account." action={<Link href="/app/esim" className="btn btn-sm">Back to eSIM store</Link>} />;
  const usedPct = (esim.dataUsedMb / esim.dataTotalMb) * 100;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title={`${esim.country} eSIM`} sub={esim.plan} action={<Link href="/app/esim" className="btn btn-ghost btn-sm">← eSIM store</Link>} />
      <section className="card" style={{ textAlign: "center", border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Mascot mood={esim.status === "active" ? "celebrate" : "wave"} size={76} />
          <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
            <StatusPill status={esim.status} />
            <Sticker tone="lime" rotate={-3}>Scan me on Wi-Fi</Sticker>
          </div>
        </div>
        <div style={{ margin: "22px 0" }}><QrPattern seed={esim.activationCode} /></div>
        <p style={{ color: "var(--muted)", lineHeight: 1.6, maxWidth: 420, margin: "0 auto" }}>
          On your phone: Settings → Mobile Data → Add eSIM → scan this code.
          Install on Wi-Fi before you travel; it activates when it first connects abroad.
        </p>
        <div className="card card-mint" style={{ border: "2px dashed var(--primary)", boxShadow: "none", margin: "18px 0", wordBreak: "break-all", fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>
          {esim.activationCode}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => {
            try { await navigator.clipboard.writeText(esim.activationCode); setCopied(true); } catch { /* blocked */ }
          }}>{copied ? "Copied ✓" : "Copy activation code"}</button>
          {esim.status === "ready" && (
            <button type="button" className="btn btn-sm" disabled={busy} onClick={async () => {
              setBusy(true);
              try { await services.esim.activate(esim.id); } finally { setBusy(false); }
            }}>{busy ? "Activating…" : "I have installed it — activate"}</button>
          )}
        </div>
      </section>
      <section className="card" style={{ marginTop: 18 }} aria-label="Data usage">
        <h2 style={{ fontSize: 19, marginBottom: 14 }}>Data usage</h2>
        <ProgressBar value={usedPct} label="eSIM data used" />
        <div className="kv" style={{ marginTop: 10 }}>
          <span>Used</span>
          <span>{(esim.dataUsedMb / 1024).toFixed(1)}GB of {(esim.dataTotalMb / 1024).toFixed(0)}GB</span>
        </div>
        <div className="kv"><span>Expires</span><span>{dateTime(esim.expiresAt)}</span></div>
        <Link href="/app/esim" style={{ fontWeight: 700, display: "inline-block", marginTop: 12 }}>Buy another eSIM →</Link>
      </section>
    </div>
  );
}
