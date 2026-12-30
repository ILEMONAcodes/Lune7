"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAppState } from "./hooks";
import { Amount, Banner, Field, PageHead, PinSheet, ProgressBar, Toggle } from "./ui";
import { Mascot, Sticker } from "./Mascot";
import { Mark } from "./Logo";
import { parseAmount, usdFull } from "@/lib/format";
import type { PurposeCard } from "@/lib/domain";
import { services } from "@/lib/services";

const VARIANT_NAMES = { deep: "Deep Lune", vivid: "Vivid", lime: "Lime" } as const;

/** Empty state with Lune asleep — same copy and actions as before, chunkier object. */
function SleepEmpty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Mascot mood="sleep" size={92} /></div>
      <h3>{title}</h3><p>{body}</p>{action}
    </div>
  );
}

export function CardVisual({ card }: { card: PurposeCard }) {
  const light = card.variant !== "lime";
  return (
    <div className={`purpose-card ${card.variant}${card.frozen ? " frozen" : ""}`} aria-label={`${card.label} card ending ${card.last4}${card.frozen ? ", frozen" : ""}`}>
      {/* cropped pattern blobs, echoing the crescent */}
      <span aria-hidden style={{ position: "absolute", width: 170, height: 170, borderRadius: "58% 42% 55% 45%/48% 56% 44% 52%", background: "rgba(255,255,255,0.16)", top: -80, right: -40, pointerEvents: "none" }} />
      <span aria-hidden style={{ position: "absolute", width: 110, height: 110, borderRadius: "50%", border: "14px solid rgba(233,196,106,0.45)", bottom: -55, left: -30, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, position: "relative" }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontWeight: 850, fontSize: 22, letterSpacing: "-0.02em" }}>{card.label}</p>
          <p style={{ opacity: 0.9, fontSize: 13.5, fontWeight: 600, marginTop: 4 }}>{card.purpose}</p>
          <p style={{ marginTop: 10 }}>
            <Sticker tone={card.variant === "lime" ? "gold" : "lime"} rotate={-4}>{VARIANT_NAMES[card.variant]}</Sticker>
          </p>
        </div>
        <Mark size={38} reversed={light} />
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
          <div>
            <div className="card-chip" aria-hidden style={{ marginBottom: 12, border: "2px solid var(--outline)" }} />
            <p className="card-number" style={{ fontSize: 16 }}>•••• •••• •••• {card.last4}</p>
          </div>
          <Mascot mood={card.frozen ? "sleep" : "coin"} size={58} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.9 }}>Balance</span>
          <Amount minor={card.balanceMinor} currency="USD" size={32} light={light} />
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
      <Banner>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Sticker tone="gold" rotate={-4}>USD wallet</Sticker>
          <span>Balance: <strong>{usdFull(usd.balanceMinor)}</strong> · <Link href="/app/convert" style={{ fontWeight: 700 }}>Convert naira to dollars →</Link></span>
        </span>
      </Banner>
      {state.cards.length === 0 ? (
        <SleepEmpty title="No cards yet" body="Create your first purpose card — subscriptions are a great place to start — and fund it from your USD wallet."
          action={<Link href="/app/cards/new" className="btn btn-sm">Create a card</Link>} />
      ) : (
        <div className="grid grid-3 cards-grid">
          {state.cards.map((card) => (
            <div key={card.id}>
              <Link href={`/app/cards/${card.id}`} aria-label={`Open ${card.label} card`} style={{ display: "block" }}>
                <CardVisual card={card} />
              </Link>
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>
                  <span style={{ fontWeight: 650 }}>Monthly limit · {usdFull(card.monthlyLimitMinor)}</span>
                  <Sticker tone={card.frozen ? "mint" : "lime"} rotate={card.frozen ? 3 : -4}>{card.frozen ? "❄ frozen" : "active"}</Sticker>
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
            <div key={s.id} className="kv" style={{ alignItems: "center" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <strong style={{ color: "var(--ink)" }}>{s.name}</strong> · {card?.label ?? "card"}
                <Sticker tone={s.renewsInDays <= 3 ? "gold" : "mint"} rotate={-3}>renews in {s.renewsInDays} days</Sticker>
              </span>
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
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <Mascot mood="celebrate" size={64} />
            <div style={{ minWidth: 0 }}>
              <Sticker tone="lime" rotate={-4}>one job per card</Sticker>
              <h2 className="sentence-head" style={{ marginTop: 10 }} aria-live="polite">
                A <span className="blank">{VARIANT_NAMES[variant]}</span> card for <span className="blank">{label.trim() ? label.trim().slice(0, 20) : "…"}</span>
              </h2>
            </div>
          </div>
          <Field label="Card name"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Subscriptions" maxLength={30} /></Field>
          <Field label="Purpose"><input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Netflix, Spotify, iCloud" maxLength={60} /></Field>
          <Field label="Colour">
            <div className="chip-row">
              {(["deep", "vivid", "lime"] as const).map((v) => (
                <button key={v} type="button" className={`chip${variant === v ? " active" : ""}`} aria-pressed={variant === v}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 18px", fontSize: 15, minHeight: 46 }} onClick={() => setVariant(v)}>
                  <span aria-hidden style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid var(--outline)", background: v === "deep" ? "linear-gradient(135deg,#063f2e,#0b6b45)" : v === "vivid" ? "linear-gradient(135deg,#0b6b45,#00a86b)" : "linear-gradient(135deg,#b7f04a,#e9c46a)" }} />
                  {VARIANT_NAMES[v]}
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
          <p style={{ marginBottom: 14 }}><Sticker tone="gold" rotate={-4}>live preview</Sticker></p>
          <div className="tilt-r"><CardVisual card={preview} /></div>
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

  if (!card) return <SleepEmpty title="Card not found" body="This card may have been closed." action={<Link href="/app/cards" className="btn btn-sm">Back to cards</Link>} />;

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
          <div className={card.frozen ? undefined : "tilt-l"}><CardVisual card={card} /></div>
          <button type="button" className={`btn btn-block ${card.frozen ? "btn-lime" : "btn-outline"}`} style={{ marginTop: 18 }} disabled={busy} onClick={toggleFreeze} aria-pressed={card.frozen}>
            {card.frozen ? "☀ Unfreeze card" : "❄ Freeze card"}
          </button>
          <p style={{ marginTop: 14 }}>
            <Sticker tone={card.frozen ? "mint" : "lime"} rotate={-3}>{card.frozen ? "❄ frosted over — payments decline" : "active — payments go through"}</Sticker>
          </p>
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
            <div className="kv" style={{ alignItems: "center" }}><span>Online payments</span><Sticker tone={card.onlinePayments ? "lime" : "mint"} rotate={-3}>{card.onlinePayments ? "On" : "Off"}</Sticker></div>
            <div className="kv" style={{ alignItems: "center" }}><span>ATM withdrawals</span><Sticker tone={card.atmWithdrawals ? "lime" : "mint"} rotate={3}>{card.atmWithdrawals ? "On" : "Off"}</Sticker></div>
            {subs.length > 0 && (
              <>
                <h3 style={{ margin: "18px 0 8px", fontSize: 16 }}>Subscriptions on this card</h3>
                {subs.map((s) => (
                  <div key={s.id} className="kv" style={{ alignItems: "center" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <strong style={{ color: "var(--ink)" }}>{s.name}</strong> · {s.status}
                      <Sticker tone={s.renewsInDays <= 3 && s.status === "active" ? "gold" : "mint"} rotate={-3}>renews in {s.renewsInDays} days</Sticker>
                    </span>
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

  if (!card) return <SleepEmpty title="Card not found" body="This card may have been closed." action={<Link href="/app/cards" className="btn btn-sm">Back to cards</Link>} />;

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
      <div style={{ marginBottom: 18 }}><CardVisual card={card} /></div>
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
          <Mascot mood="calm" size={60} />
          <div style={{ minWidth: 0 }}>
            <Sticker tone="mint" rotate={-4}>you hold the switches</Sticker>
            <h2 className="sentence-head" style={{ marginTop: 10 }}>Tune <span className="blank">{label.trim() ? label.trim().slice(0, 20) : "…"}</span></h2>
          </div>
        </div>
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
      <PageHead title="Subscriptions" sub="We warn you 3 days before a renewal if the card balance will not cover it — no surprise declines."
        action={<Mascot mood="calm" size={64} />} />
      {state.subscriptions.length === 0 ? (
        <SleepEmpty title="No subscriptions tracked" body="Pay for a subscription with a Lune7 card and it will appear here with renewal reminders." action={<Link href="/app/cards" className="btn btn-sm">See my cards</Link>} />
      ) : (
        <div className="grid grid-2">
          {state.subscriptions.map((s, i) => {
            const card = state.cards.find((c) => c.id === s.cardId);
            const short = card ? card.balanceMinor < s.amountMinor : false;
            return (
              <section key={s.id} className="card" aria-label={`${s.name} subscription`}
                style={{ background: ["var(--pastel-1)", "var(--pastel-gold)", "var(--pastel-3)", "var(--pastel-2)"][i % 4], border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ minWidth: 0 }}>
                    <h2 style={{ fontSize: 22 }}>{s.name}</h2>
                    <p style={{ color: "#3E5B4C", fontWeight: 600, marginTop: 4 }}>
                      {card?.label ?? "Card"} ····{card?.last4}
                    </p>
                    <p style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Sticker tone={s.status === "active" ? "lime" : s.status === "paused" ? "gold" : "deep"} rotate={-4}>{s.status}</Sticker>
                      {s.status === "active" && <Sticker tone={s.renewsInDays <= 3 ? "gold" : "mint"} rotate={3}>renews in {s.renewsInDays} days</Sticker>}
                    </p>
                  </div>
                  <p style={{ fontSize: 26, fontWeight: 850, letterSpacing: "-0.02em" }}>{usdFull(s.amountMinor)}<span style={{ fontSize: 13, color: "#3E5B4C", fontWeight: 650 }}>/mo</span></p>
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
