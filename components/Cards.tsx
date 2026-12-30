"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAppState } from "./hooks";
import { Amount, Banner, EmptyState, Field, PageHead, PinSheet, ProgressBar, Toggle } from "./ui";
import { Mark } from "./Logo";
import { parseAmount, usdFull } from "@/lib/format";
import type { PurposeCard } from "@/lib/domain";
import { services } from "@/lib/services";

export function CardVisual({ card }: { card: PurposeCard }) {
  return (
    <div className={`purpose-card ${card.variant}${card.frozen ? " frozen" : ""}`} aria-label={`${card.label} card ending ${card.last4}${card.frozen ? ", frozen" : ""}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontWeight: 800, fontSize: 19 }}>{card.label}</p>
          <p style={{ opacity: 0.85, fontSize: 13, marginTop: 3 }}>{card.purpose}</p>
        </div>
        <Mark size={34} reversed={card.variant !== "lime"} />
      </div>
      <div>
        <div className="card-chip" aria-hidden style={{ marginBottom: 14 }} />
        <p className="card-number">•••• •••• •••• {card.last4}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 10 }}>
          <span style={{ fontSize: 13, opacity: 0.85 }}>Balance</span>
          <Amount minor={card.balanceMinor} currency="USD" size={30} light={card.variant !== "lime"} />
        </div>
      </div>
    </div>
  );
}

export function Cards() {
  const state = useAppState();
  const usd = state.wallets.find((w) => w.currency === "USD")!;
  return (
    <div>
      <PageHead title="Dollar cards" sub="One card per purpose, each with its own balance and limit — a leak in one never drains the others."
        action={<Link href="/app/cards/new" className="btn btn-sm">＋ New card</Link>} />
      <Banner>USD wallet balance: <strong>{usdFull(usd.balanceMinor)}</strong> · <Link href="/app/convert" style={{ fontWeight: 700 }}>Convert naira to dollars →</Link></Banner>
      {state.cards.length === 0 ? (
        <EmptyState title="No cards yet" body="Create your first purpose card — subscriptions are a great place to start — and fund it from your USD wallet."
          action={<Link href="/app/cards/new" className="btn btn-sm">Create a card</Link>} />
      ) : (
        <div className="grid grid-3 cards-grid">
          {state.cards.map((card) => (
            <div key={card.id}>
              <Link href={`/app/cards/${card.id}`} aria-label={`Open ${card.label} card`} style={{ display: "block" }}>
                <CardVisual card={card} />
              </Link>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)", marginBottom: 6 }}>
                  <span>Monthly limit</span><span>{usdFull(card.monthlyLimitMinor)}</span>
                </div>
                <ProgressBar value={(card.balanceMinor / Math.max(1, card.monthlyLimitMinor)) * 100} label={`${card.label} balance against limit`} />
              </div>
            </div>
          ))}
        </div>
      )}
      <section className="card" style={{ marginTop: 22 }} aria-label="Card subscriptions">
        <div className="section-title" style={{ marginTop: 0 }}>
          <h2>Subscriptions on your cards</h2>
          <Link href="/app/subscriptions">Manage →</Link>
        </div>
        {state.subscriptions.filter((s) => s.status === "active").map((s) => {
          const card = state.cards.find((c) => c.id === s.cardId);
          return (
            <div key={s.id} className="kv">
              <span>{s.name} · {card?.label ?? "card"} · renews in {s.renewsInDays} days</span>
              <span>{usdFull(s.amountMinor)}</span>
            </div>
          );
        })}
        {state.subscriptions.length === 0 && <p style={{ color: "var(--muted)" }}>Nothing renewing yet.</p>}
      </section>
    </div>
  );
}

export function CreateCard() {
  const state = useAppState();
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [purpose, setPurpose] = useState("");
  const [variant, setVariant] = useState<"deep" | "vivid" | "lime">("deep");
  const [limit, setLimit] = useState("200");
  const [fund, setFund] = useState("50");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const usd = state.wallets.find((w) => w.currency === "USD")!;
  const preview: PurposeCard = {
    id: "preview", label: label || "New card", purpose: purpose || "What is this card for?",
    balanceMinor: parseAmount(fund), last4: "0000", variant,
    monthlyLimitMinor: parseAmount(limit), frozen: false, onlinePayments: true, atmWithdrawals: false,
    createdAt: new Date().toISOString(),
  };

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const id = await services.cards.create({ label, purpose, variant, monthlyLimitMinor: parseAmount(limit), fundMinor: parseAmount(fund), pin });
      router.push(`/app/cards/${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create the card."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title="Create a purpose card" sub={`Funded from your USD wallet (${usdFull(usd.balanceMinor)} available). Card numbers are issued by our card partner and never stored by Lune7.`} />
      {error && <Banner tone="error">{error}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card">
          <Field label="Card name"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Subscriptions" maxLength={30} /></Field>
          <Field label="Purpose"><input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Netflix, Spotify, iCloud" maxLength={60} /></Field>
          <Field label="Colour">
            <div className="chip-row">
              {(["deep", "vivid", "lime"] as const).map((v) => (
                <button key={v} type="button" className={`chip${variant === v ? " active" : ""}`} aria-pressed={variant === v} onClick={() => setVariant(v)}>
                  {v === "deep" ? "Deep Lune" : v === "vivid" ? "Vivid" : "Lime"}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Monthly spending limit ($)"><input className="input" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} /></Field>
          <Field label="Fund it now ($)" hint="Moves from your USD wallet onto the card.">
            <input className="input" inputMode="decimal" value={fund} onChange={(e) => setFund(e.target.value)} />
          </Field>
          <button type="button" className="btn btn-block" disabled={!label.trim() || parseAmount(fund) <= 0} onClick={() => setPinOpen(true)}>
            {!label.trim() ? "Name your card" : `Create card · fund ${usdFull(parseAmount(fund))}`}
          </button>
        </section>
        <div>
          <p style={{ color: "var(--muted)", fontWeight: 650, marginBottom: 12 }}>Preview</p>
          <CardVisual card={preview} />
          <Banner>Freeze this card any time and it frosts over — online payments stop instantly, and unfreezing is one tap.</Banner>
        </div>
      </div>
      <PinSheet open={pinOpen} sub={`Creating “${label}” and funding ${usdFull(parseAmount(fund))} from your USD wallet.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function CardDetail({ id }: { id: string }) {
  const state = useAppState();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<"fund" | "withdraw">("fund");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const card = state.cards.find((c) => c.id === id);
  const usd = state.wallets.find((w) => w.currency === "USD")!;

  if (!card) return <EmptyState title="Card not found" body="This card may have been closed." action={<Link href="/app/cards" className="btn btn-sm">Back to cards</Link>} />;

  const toggleFreeze = async () => {
    setBusy(true);
    try { await services.cards.setFrozen(card.id, !card.frozen); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      if (mode === "fund") await services.cards.fund(card.id, parseAmount(amount), pin);
      else await services.cards.withdraw(card.id, parseAmount(amount), pin);
      setAmount(""); setPinOpen(false);
    } catch (e) { setError(e instanceof Error ? e.message : "That did not work."); setPinOpen(false); }
    finally { setBusy(false); }
  };
  const subs = state.subscriptions.filter((s) => s.cardId === card.id);

  return (
    <div>
      <PageHead title={card.label} sub={card.purpose} action={<Link href={`/app/cards/${card.id}/settings`} className="btn btn-ghost btn-sm">Card settings</Link>} />
      {error && <Banner tone="error">{error}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div>
          <CardVisual card={card} />
          <button type="button" className={`btn btn-block ${card.frozen ? "" : "btn-outline"}`} style={{ marginTop: 16 }} disabled={busy} onClick={toggleFreeze}>
            {card.frozen ? "Unfreeze card" : "❄ Freeze card"}
          </button>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 12, lineHeight: 1.6 }}>
            {card.frozen
              ? "This card is frozen — every payment attempt will decline until you unfreeze it."
              : "Freezing stops all payments instantly. Decline reasons from the issuer are shown here when they happen."}
          </p>
        </div>
        <div className="grid" style={{ gap: 18 }}>
          <section className="card" aria-label="Fund or withdraw">
            <div className="segmented" role="tablist" aria-label="Fund or withdraw" style={{ marginBottom: 18 }}>
              {(["fund", "withdraw"] as const).map((m) => (
                <button key={m} type="button" role="tab" aria-selected={mode === m} className={`seg${mode === m ? " active" : ""}`} onClick={() => setMode(m)}>
                  {m === "fund" ? "Fund card" : "Withdraw to wallet"}
                </button>
              ))}
            </div>
            <Field label="Amount ($)" hint={mode === "fund" ? `USD wallet: ${usdFull(usd.balanceMinor)}` : `Card balance: ${usdFull(card.balanceMinor)}`}>
              <input className="input input-amount" inputMode="decimal" placeholder="$0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount in dollars" />
            </Field>
            <button type="button" className="btn btn-block" disabled={parseAmount(amount) <= 0} onClick={() => setPinOpen(true)}>
              {mode === "fund" ? `Fund ${usdFull(parseAmount(amount))}` : `Withdraw ${usdFull(parseAmount(amount))}`}
            </button>
          </section>
          <section className="card" aria-label="Card limits and subscriptions">
            <div className="kv"><span>Monthly limit</span><span>{usdFull(card.monthlyLimitMinor)}</span></div>
            <div className="kv"><span>Online payments</span><span>{card.onlinePayments ? "On" : "Off"}</span></div>
            <div className="kv"><span>ATM withdrawals</span><span>{card.atmWithdrawals ? "On" : "Off"}</span></div>
            {subs.length > 0 && (
              <>
                <h3 style={{ margin: "18px 0 8px", fontSize: 16 }}>Subscriptions on this card</h3>
                {subs.map((s) => (
                  <div key={s.id} className="kv">
                    <span>{s.name} · {s.status} · renews in {s.renewsInDays} days</span>
                    <span>{usdFull(s.amountMinor)}</span>
                  </div>
                ))}
                <Link href="/app/subscriptions" style={{ fontWeight: 700, display: "inline-block", marginTop: 10 }}>Manage subscriptions →</Link>
              </>
            )}
          </section>
        </div>
      </div>
      <PinSheet open={pinOpen} sub={`${mode === "fund" ? "Funding" : "Withdrawing"} ${usdFull(parseAmount(amount))} ${mode === "fund" ? "onto" : "from"} your ${card.label} card.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function CardSettings({ id }: { id: string }) {
  const state = useAppState();
  const card = state.cards.find((c) => c.id === id);
  const [label, setLabel] = useState(card?.label ?? "");
  const [purpose, setPurpose] = useState(card?.purpose ?? "");
  const [limit, setLimit] = useState(card ? String(card.monthlyLimitMinor / 100) : "");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!card) return <EmptyState title="Card not found" body="This card may have been closed." action={<Link href="/app/cards" className="btn btn-sm">Back to cards</Link>} />;

  const save = async () => {
    setBusy(true);
    try {
      await services.cards.updateSettings(card.id, { label, purpose, monthlyLimitMinor: parseAmount(limit) });
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Card settings" sub={`${card.label} ····${card.last4}`} action={<Link href={`/app/cards/${card.id}`} className="btn btn-ghost btn-sm">← Card</Link>} />
      {saved && <Banner tone="lime">Settings saved ✓</Banner>}
      <section className="card">
        <Field label="Card name"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={30} /></Field>
        <Field label="Purpose"><input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={60} /></Field>
        <Field label="Monthly spending limit ($)" hint="Drag the number or tap to type — declines start at this cap.">
          <input className="input input-amount" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Monthly limit in dollars" />
          <input type="range" min={10} max={2000} step={10} value={Math.min(2000, Number(limit) || 10)}
            onChange={(e) => setLimit(e.target.value)} aria-label="Monthly limit slider" style={{ width: "100%", marginTop: 14, accentColor: "var(--primary)" }} />
        </Field>
        <div className="kv">
          <span>Online payments</span>
          <Toggle label="Online payments" checked={card.onlinePayments} onChange={(v) => services.cards.updateSettings(card.id, { onlinePayments: v })} />
        </div>
        <div className="kv">
          <span>ATM withdrawals</span>
          <Toggle label="ATM withdrawals" checked={card.atmWithdrawals} onChange={(v) => services.cards.updateSettings(card.id, { atmWithdrawals: v })} />
        </div>
        <div className="kv">
          <span>Card frozen</span>
          <Toggle label="Freeze card" checked={card.frozen} onChange={(v) => services.cards.setFrozen(card.id, v)} />
        </div>
        <button type="button" className="btn btn-block" style={{ marginTop: 18 }} disabled={busy || !label.trim()} onClick={save}>
          {busy ? "Saving…" : "Save settings"}
        </button>
      </section>
    </div>
  );
}

export function Subscriptions() {
  const state = useAppState();
  const [busyId, setBusyId] = useState("");
  const act = async (id: string, fn: () => Promise<void>) => {
    setBusyId(id);
    try { await fn(); } finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHead title="Subscriptions" sub="We warn you 3 days before a renewal if the card balance will not cover it — no surprise declines." />
      {state.subscriptions.length === 0 ? (
        <EmptyState title="No subscriptions tracked" body="Pay for a subscription with a Lune7 card and it will appear here with renewal reminders." action={<Link href="/app/cards" className="btn btn-sm">See my cards</Link>} />
      ) : (
        <div className="grid grid-2">
          {state.subscriptions.map((s) => {
            const card = state.cards.find((c) => c.id === s.cardId);
            const short = card ? card.balanceMinor < s.amountMinor : false;
            return (
              <section key={s.id} className="card" aria-label={`${s.name} subscription`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <h2 style={{ fontSize: 20 }}>{s.name}</h2>
                    <p style={{ color: "var(--muted)", marginTop: 4 }}>
                      {card?.label ?? "Card"} ····{card?.last4} · {s.status}
                    </p>
                  </div>
                  <p style={{ fontSize: 22, fontWeight: 800 }}>{usdFull(s.amountMinor)}<span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>/mo</span></p>
                </div>
                {s.status === "active" && (
                  <Banner tone={short ? "error" : s.renewsInDays <= 3 ? "lime" : "mint"}>
                    {short
                      ? `Renews in ${s.renewsInDays} days but the card holds ${usdFull(card?.balanceMinor ?? 0)} — top up to avoid a decline.`
                      : `Renews in ${s.renewsInDays} days. Card balance ${usdFull(card?.balanceMinor ?? 0)} — you are covered.`}
                  </Banner>
                )}
                <div className="kv">
                  <span>Remind me 3 days before</span>
                  <Toggle label={`Reminder for ${s.name}`} checked={s.remind} onChange={(v) => act(s.id, () => services.cards.setSubscriptionReminder(s.id, v))} />
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                  {short && card && <Link href={`/app/cards/${card.id}`} className="btn btn-sm">Top up card</Link>}
                  {s.status === "active" && <button type="button" className="btn btn-ghost btn-sm" disabled={busyId === s.id} onClick={() => act(s.id, () => services.cards.setSubscriptionStatus(s.id, "paused"))}>Pause</button>}
                  {s.status === "paused" && <button type="button" className="btn btn-sm" disabled={busyId === s.id} onClick={() => act(s.id, () => services.cards.setSubscriptionStatus(s.id, "active"))}>Resume</button>}
                  {s.status !== "cancelled" && <button type="button" className="btn btn-outline btn-sm" disabled={busyId === s.id} onClick={() => act(s.id, () => services.cards.setSubscriptionStatus(s.id, "cancelled"))}>Cancel</button>}
                  {s.status === "cancelled" && <button type="button" className="btn btn-ghost btn-sm" disabled={busyId === s.id} onClick={() => act(s.id, () => services.cards.setSubscriptionStatus(s.id, "active"))}>Reactivate</button>}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
