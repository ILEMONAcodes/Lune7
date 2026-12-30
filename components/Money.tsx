"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppState } from "./hooks";
import { Banner, EmptyState, Field, PageHead, PinSheet, ProgressBar, Segmented, StatusPill, Toggle } from "./ui";
import { dateTime, money, ngn, parseAmount } from "@/lib/format";
import { GADGETS, PEOPLE, type Currency } from "@/lib/domain";
import { services } from "@/lib/services";

/* ---------------- Savings pockets ---------------- */
export function Pockets() {
  const state = useAppState();
  return (
    <div>
      <PageHead title="Savings pockets" sub="Money kept aside for a goal. Pockets earn no interest — we say so plainly — and withdrawals are instant with no penalty."
        action={<Link href="/app/pockets/new" className="btn btn-sm">＋ New pocket</Link>} />
      {state.pockets.length === 0 ? (
        <EmptyState title="No pockets yet" body="Rent, school fees, travel, emergencies — give the goal a name and watch it fill." action={<Link href="/app/pockets/new" className="btn btn-sm">Create a pocket</Link>} />
      ) : (
        <div className="grid grid-2">
          {state.pockets.map((p) => (
            <Link key={p.id} href={`/app/pockets/${p.id}`} className="card" style={{ color: "var(--ink)", display: "block" }} aria-label={`Open ${p.name} pocket`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <h2 style={{ fontSize: 20 }}>☾ {p.name}</h2>
                <span style={{ fontWeight: 800, color: "var(--primary)" }}>{Math.min(100, Math.round((p.savedMinor / p.goalMinor) * 100))}%</span>
              </div>
              <p style={{ fontSize: 28, fontWeight: 850, margin: "12px 0 4px" }}>{money(p.savedMinor, p.currency)}</p>
              <p style={{ color: "var(--muted)", marginBottom: 14 }}>of {money(p.goalMinor, p.currency)} goal · auto-save {p.autoPaused ? "paused" : p.autoSave}</p>
              <ProgressBar value={(p.savedMinor / p.goalMinor) * 100} label={`${p.name} progress`} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function CreatePocket() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [autoSave, setAutoSave] = useState("₦10,000 every Monday");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true); setError("");
    try {
      const id = await services.pockets.create({ name, goalMinor: parseAmount(goal), currency, autoSave });
      router.push(`/app/pockets/${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create the pocket."); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Create a pocket" sub="Name the goal, set the target. No interest, no lock-in — just money kept aside on purpose." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <Field label="Pocket name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rent, School fees, London trip" maxLength={40} /></Field>
        <div className="chip-row" style={{ marginBottom: 16 }}>
          {["Rent", "School fees", "Travel", "Emergency", "New phone"].map((n) => (
            <button key={n} type="button" className={`chip${name === n ? " active" : ""}`} onClick={() => setName(n)}>{n}</button>
          ))}
        </div>
        <Field label="Currency">
          <Segmented label="Pocket currency" value={currency} onChange={setCurrency}
            options={[{ value: "NGN", label: "Naira ₦" }, { value: "USD", label: "Dollars $" }]} />
        </Field>
        <Field label={`Goal (${currency === "NGN" ? "₦" : "$"})`}>
          <input className="input input-amount" inputMode="decimal" placeholder="0" value={goal} onChange={(e) => setGoal(e.target.value)} aria-label="Pocket goal" />
        </Field>
        <Field label="Auto-save rule">
          <select className="input" value={autoSave} onChange={(e) => setAutoSave(e.target.value)}>
            <option>₦5,000 every Friday</option>
            <option>₦10,000 every Monday</option>
            <option>₦25,000 every Friday</option>
            <option>₦50,000 every month</option>
            <option>$50 every month</option>
            <option>Manual only</option>
          </select>
        </Field>
        <button type="button" className="btn btn-block" disabled={busy || !name.trim() || parseAmount(goal) <= 0} onClick={submit}>
          {busy ? "Creating…" : !name.trim() ? "Name your pocket" : `Create “${name}” pocket`}
        </button>
      </section>
    </div>
  );
}

export function PocketDetail({ id }: { id: string }) {
  const state = useAppState();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<"add" | "withdraw">("add");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const pocket = state.pockets.find((p) => p.id === id);
  if (!pocket) return <EmptyState title="Pocket not found" body="This pocket may have been closed." action={<Link href="/app/pockets" className="btn btn-sm">Back to pockets</Link>} />;
  const pct = Math.min(100, Math.round((pocket.savedMinor / pocket.goalMinor) * 100));

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      if (mode === "add") await services.pockets.add(pocket.id, parseAmount(amount), pin);
      else await services.pockets.withdraw(pocket.id, parseAmount(amount), pin);
      setAmount(""); setPinOpen(false);
    } catch (e) { setError(e instanceof Error ? e.message : "That did not work."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <PageHead title={`☾ ${pocket.name}`} action={<Link href="/app/pockets" className="btn btn-ghost btn-sm">← Pockets</Link>} />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="balance-card" aria-label="Pocket balance">
        <div className="balance-label">Saved so far · no interest, plainly</div>
        <p style={{ fontSize: 48, fontWeight: 850, marginTop: 10 }}>{money(pocket.savedMinor, pocket.currency)}</p>
        <p style={{ color: "#bfe6d2", marginTop: 6 }}>of {money(pocket.goalMinor, pocket.currency)} goal · {pct}% there</p>
        <div style={{ marginTop: 18, position: "relative", zIndex: 1 }}>
          <ProgressBar value={pct} label={`${pocket.name} progress`} />
        </div>
        {pct >= 100 && <Banner tone="lime">Goal reached 🎉 Withdraw any time, or raise the goal by creating a new pocket.</Banner>}
      </section>
      <section className="card" style={{ marginTop: 18 }}>
        <div className="segmented" role="tablist" aria-label="Add or withdraw" style={{ marginBottom: 18 }}>
          {(["add", "withdraw"] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} className={`seg${mode === m ? " active" : ""}`} onClick={() => setMode(m)}>
              {m === "add" ? "Add money" : "Withdraw"}
            </button>
          ))}
        </div>
        <Field label={`Amount (${pocket.currency === "NGN" ? "₦" : "$"})`}>
          <input className="input input-amount" inputMode="decimal" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Pocket amount" />
        </Field>
        <button type="button" className="btn btn-block" disabled={parseAmount(amount) <= 0} onClick={() => setPinOpen(true)}>
          {mode === "add" ? `Add ${money(parseAmount(amount), pocket.currency)}` : `Withdraw ${money(parseAmount(amount), pocket.currency)}`}
        </button>
        <div className="kv" style={{ marginTop: 18 }}>
          <span>Auto-save · {pocket.autoSave}</span>
          <Toggle label="Pause auto-save" checked={!pocket.autoPaused} onChange={(v) => services.pockets.setAutoPaused(pocket.id, !v)} />
        </div>
      </section>
      <PinSheet open={pinOpen} sub={`${mode === "add" ? "Adding" : "Withdrawing"} ${money(parseAmount(amount), pocket.currency)} ${mode === "add" ? "to" : "from"} your ${pocket.name} pocket.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

/* ---------------- Bill splitting ---------------- */
export function Splits() {
  const state = useAppState();
  return (
    <div>
      <PageHead title="Split a bill" sub="Dinner, rent, a group gift — everyone sees their share and who has paid."
        action={<Link href="/app/splits/new" className="btn btn-sm">＋ New split</Link>} />
      {state.splits.length === 0 ? (
        <EmptyState title="No splits yet" body="Split your first bill and shares land back in your wallet as friends pay." action={<Link href="/app/splits/new" className="btn btn-sm">Split a bill</Link>} />
      ) : (
        <div className="grid grid-2">
          {state.splits.map((s) => {
            const paid = s.members.filter((m) => m.paid).length;
            return (
              <Link key={s.id} href={`/app/splits/${s.id}`} className="card" style={{ color: "var(--ink)", display: "block" }} aria-label={`Open split ${s.title}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <h2 style={{ fontSize: 20 }}>{s.title}</h2>
                  <StatusPill status={s.status} />
                </div>
                <p style={{ fontSize: 28, fontWeight: 850, margin: "12px 0 4px" }}>{money(s.totalMinor, "NGN")}</p>
                <p style={{ color: "var(--muted)", marginBottom: 14 }}>
                  {paid} of {s.members.length} friends paid · {money(Math.round(s.totalMinor / (s.members.length + 1)), "NGN")} each
                </p>
                <ProgressBar value={(paid / Math.max(1, s.members.length)) * 100} label={`${s.title} collection progress`} />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CreateSplit() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [total, setTotal] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [customName, setCustomName] = useState("");
  const [customPhone, setCustomPhone] = useState("");
  const [custom, setCustom] = useState<{ name: string; phone: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const totalMinor = parseAmount(total);
  const members = [
    ...PEOPLE.filter((p) => selected.includes(p.name)).map((p) => ({ name: p.name, phone: "0803 555 01" + p.account.slice(-2) })),
    ...custom,
  ];
  const share = members.length ? Math.round(totalMinor / (members.length + 1)) : 0;

  const submit = async () => {
    setBusy(true); setError("");
    try {
      const id = await services.splits.create({ title, totalMinor, members });
      router.push(`/app/splits/${id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create the split."); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <PageHead title="Split a bill" sub="You cover your share; friends pay theirs into your wallet." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <Field label="What is it for?"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Dinner at Nok by Alara" maxLength={60} /></Field>
        <Field label="Total bill (₦)"><input className="input input-amount" inputMode="decimal" placeholder="₦0" value={total} onChange={(e) => setTotal(e.target.value)} aria-label="Total bill" /></Field>
        <Field label="Who is splitting with you?">
          <div className="grid grid-keep-2">
            {PEOPLE.map((p) => (
              <button key={p.name} type="button" className="action-tile" aria-pressed={selected.includes(p.name)}
                style={selected.includes(p.name) ? { outline: "3px solid var(--vivid)" } : undefined}
                onClick={() => setSelected(selected.includes(p.name) ? selected.filter((n) => n !== p.name) : [...selected, p.name])}>
                <span className="tile-icon" aria-hidden>{p.name[0]}</span>
                {p.name}<small>{selected.includes(p.name) ? "Included ✓" : "Tap to include"}</small>
              </button>
            ))}
          </div>
        </Field>
        <div className="grid grid-keep-2">
          <Field label="Add someone else — name"><input className="input" value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Full name" /></Field>
          <Field label="Phone"><input className="input" type="tel" value={customPhone} onChange={(e) => setCustomPhone(e.target.value)} placeholder="0803 555 0100" /></Field>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!customName.trim() || customPhone.trim().length < 7}
          onClick={() => { setCustom([...custom, { name: customName.trim(), phone: customPhone.trim() }]); setCustomName(""); setCustomPhone(""); }}>
          ＋ Add person
        </button>
        {custom.length > 0 && <p style={{ color: "var(--muted)", marginTop: 10 }}>Added: {custom.map((c) => c.name).join(", ")}</p>}
        {members.length > 0 && totalMinor > 0 && (
          <Banner tone="lime">{members.length + 1} people · {money(share, "NGN")} each. Friends get a payment link by SMS.</Banner>
        )}
        <button type="button" className="btn btn-block" style={{ marginTop: 16 }} disabled={busy || !title.trim() || totalMinor <= 0 || members.length === 0} onClick={submit}>
          {busy ? "Creating…" : members.length === 0 ? "Pick at least one person" : `Create split · ${money(share, "NGN")} each`}
        </button>
      </section>
    </div>
  );
}

export function SplitDetail({ id }: { id: string }) {
  const state = useAppState();
  const [busyName, setBusyName] = useState("");
  const [notice, setNotice] = useState("");
  const split = state.splits.find((s) => s.id === id);
  if (!split) return <EmptyState title="Split not found" body="This split may belong to another account." action={<Link href="/app/splits" className="btn btn-sm">Back to splits</Link>} />;
  const share = Math.round(split.totalMinor / (split.members.length + 1));
  const paid = split.members.filter((m) => m.paid).length;

  const act = async (name: string, fn: () => Promise<void>, msg: string) => {
    setBusyName(name); setNotice("");
    try { await fn(); setNotice(msg); } finally { setBusyName(""); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <PageHead title={split.title} sub={`Created ${dateTime(split.createdAt)}`} action={<Link href="/app/splits" className="btn btn-ghost btn-sm">← Splits</Link>} />
      {notice && <Banner tone="lime">{notice}</Banner>}
      <section className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10 }}>
          <p style={{ fontSize: 36, fontWeight: 850 }}>{money(split.totalMinor, "NGN")}</p>
          <StatusPill status={split.status} />
        </div>
        <p style={{ color: "var(--muted)", margin: "8px 0 16px" }}>
          {money(share, "NGN")} each · {paid} of {split.members.length} friends paid
          {split.status === "settled" ? " · everyone is square 🎉" : ""}
        </p>
        <ProgressBar value={(paid / Math.max(1, split.members.length)) * 100} label="Split collection progress" />
        <div style={{ marginTop: 20 }}>
          <div className="kv"><span>You (organiser)</span><span>Covered ✓</span></div>
          {split.members.map((m) => (
            <div key={m.name} className="kv">
              <span>{m.name} · {m.phone}</span>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {m.paid ? <StatusPill status="successful" /> : (
                  <>
                    <button type="button" className="chip" disabled={busyName === m.name}
                      onClick={() => act(m.name, () => services.splits.remind(split.id, m.name), `Reminder sent to ${m.name}.`)}>
                      Remind
                    </button>
                    <button type="button" className="chip" disabled={busyName === m.name}
                      onClick={() => act(m.name, () => services.splits.markPaid(split.id, m.name), `${m.name} paid ${money(share, "NGN")} into your wallet.`)}>
                      Simulate payment
                    </button>
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 16, lineHeight: 1.6 }}>
          In the live product friends pay from their own bank or Lune7 wallet via the SMS link;
          “simulate payment” stands in for that here.
        </p>
      </section>
    </div>
  );
}

/* ---------------- Gadget shop ---------------- */
export function Shop() {
  const state = useAppState();
  const [tag, setTag] = useState("All");
  const [query, setQuery] = useState("");
  const tags = ["All", ...new Set(GADGETS.map((g) => g.tag))];
  const items = GADGETS.filter((g) => (tag === "All" || g.tag === tag) && g.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <PageHead title="Gadget shop" sub="Phones, audio and laptops with Nigerian warranty — paid from your wallet, tracked to your door."
        action={<Link href="/app/shop/orders" className="btn btn-ghost btn-sm">My orders ({state.orders.length})</Link>} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <input className="input" style={{ flex: "1 1 220px", background: "var(--wash)", borderColor: "transparent" }}
          placeholder="Search gadgets" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search gadgets" />
        <div className="chip-row" role="group" aria-label="Filter by category">
          {tags.map((t) => <button key={t} type="button" className={`chip${tag === t ? " active" : ""}`} aria-pressed={tag === t} onClick={() => setTag(t)}>{t}</button>)}
        </div>
      </div>
      {items.length === 0
        ? <EmptyState title="No gadgets match" body="Try another search or category." />
        : (
          <div className="grid grid-3">
            {items.map((g) => (
              <Link key={g.id} href={`/app/shop/${g.id}`} className="card" style={{ color: "var(--ink)", display: "block" }} aria-label={`View ${g.name}`}>
                <div style={{ background: "var(--mint)", borderRadius: 18, height: 140, display: "grid", placeItems: "center", fontSize: 64, color: "var(--primary)", marginBottom: 16 }} aria-hidden>{g.glyph}</div>
                <p style={{ fontWeight: 750, fontSize: 17 }}>{g.name}</p>
                <p style={{ color: "var(--muted)", fontSize: 14, margin: "5px 0 10px" }}>{g.tag} · {g.stock}</p>
                <p style={{ fontSize: 21, fontWeight: 850 }}>{ngn(g.priceMinor)}</p>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}

export function ProductDetail({ id }: { id: string }) {
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const product = GADGETS.find((g) => g.id === id);
  if (!product) return <EmptyState title="Product not found" body="It may have sold out." action={<Link href="/app/shop" className="btn btn-sm">Back to shop</Link>} />;

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const orderId = await services.shop.checkout({ productId: product.id, address, pin });
      router.push(`/app/shop/orders/${orderId}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Checkout failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title={product.name} action={<Link href="/app/shop" className="btn btn-ghost btn-sm">← Shop</Link>} />
      {error && <Banner tone="error">{error}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div style={{ background: "var(--mint)", borderRadius: 28, minHeight: 320, display: "grid", placeItems: "center", fontSize: 150, color: "var(--primary)" }} aria-hidden>{product.glyph}</div>
        <section className="card">
          <p style={{ fontSize: 34, fontWeight: 850 }}>{ngn(product.priceMinor)}</p>
          <p style={{ color: "var(--muted)", margin: "8px 0 16px", lineHeight: 1.6 }}>{product.blurb}</p>
          <div className="kv"><span>Availability</span><span>{product.stock}</span></div>
          <div className="kv"><span>Delivery</span><span>2–4 working days · free in Lagos</span></div>
          <div className="kv"><span>Warranty</span><span>Nigerian warranty included</span></div>
          <div className="kv"><span>Returns</span><span>7 days, sealed</span></div>
          <div style={{ marginTop: 18 }}>
            <Field label="Delivery address">
              <textarea className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)}
                placeholder="House number, street, area, city, state" />
            </Field>
            <button type="button" className="btn btn-block" disabled={address.trim().length < 12} onClick={() => setPinOpen(true)}>
              {address.trim().length < 12 ? "Enter your delivery address" : `Pay ${ngn(product.priceMinor)} from wallet`}
            </button>
          </div>
        </section>
      </div>
      <PinSheet open={pinOpen} sub={`Ordering ${product.name} for ${ngn(product.priceMinor)}, delivered to ${address}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function Orders() {
  const state = useAppState();
  return (
    <div>
      <PageHead title="My orders" sub="Every gadget order, tracked from confirmation to your door."
        action={<Link href="/app/shop" className="btn btn-sm">Shop more</Link>} />
      {state.orders.length === 0 ? (
        <EmptyState title="No orders yet" body="Your first gadget order will be tracked here." action={<Link href="/app/shop" className="btn btn-sm">Browse gadgets</Link>} />
      ) : (
        <section className="card">
          {state.orders.map((o) => (
            <Link key={o.id} href={`/app/shop/orders/${o.id}`} className="tx-row">
              <span className="tx-main">
                <span className="tx-title">{o.productName}</span>
                <span className="tx-detail">{o.reference} · {dateTime(o.createdAt)}</span>
              </span>
              <span className="tx-side">
                <span className="tx-amount">{ngn(o.priceMinor)}</span>
                <StatusPill status={o.status} />
              </span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const state = useAppState();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const order = state.orders.find((o) => o.id === id);
  if (!order) return <EmptyState title="Order not found" body="This order may belong to another account." action={<Link href="/app/shop/orders" className="btn btn-sm">Back to orders</Link>} />;
  const flow = ["confirmed", "packed", "in-transit", "delivered"];
  const idx = flow.indexOf(order.status);

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title={order.productName} action={<Link href="/app/shop/orders" className="btn btn-ghost btn-sm">← Orders</Link>} />
      {notice && <Banner tone="lime">{notice}</Banner>}
      <section className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10 }}>
          <p style={{ fontSize: 32, fontWeight: 850 }}>{ngn(order.priceMinor)}</p>
          <StatusPill status={order.status} />
        </div>
        <div className="kv" style={{ marginTop: 12 }}><span>Reference</span><span>{order.reference}</span></div>
        <div className="kv"><span>Ordered</span><span>{dateTime(order.createdAt)}</span></div>
        <div className="kv"><span>Deliver to</span><span>{order.address}</span></div>
        <h3 style={{ margin: "24px 0 16px", fontSize: 17 }}>Delivery tracking</h3>
        {order.status === "cancelled" ? (
          <Banner tone="error">This order was cancelled and refunded to your wallet in full.</Banner>
        ) : (
          <div className="timeline">
            {flow.map((s, i) => (
              <div key={s} className={`tl-item${i <= idx ? " done" : ""}`}>
                <span className="tl-dot" aria-hidden>{i <= idx ? "✓" : "…"}</span>
                <div><h4 style={{ textTransform: "capitalize" }}>{s.replace("-", " ")}</h4></div>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
          {order.status !== "delivered" && order.status !== "cancelled" && (
            <>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={async () => {
                setBusy(true);
                try { await services.shop.advanceOrder(order.id); setNotice("Delivery status updated (simulated courier step)."); }
                finally { setBusy(false); }
              }}>Simulate courier step</button>
              <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={async () => {
                setBusy(true);
                try { await services.shop.cancelOrder(order.id); setNotice("Order cancelled — full refund sent to your wallet."); }
                finally { setBusy(false); }
              }}>Cancel & refund</button>
            </>
          )}
          {order.status === "delivered" && <Link href="/app/shop" className="btn btn-sm">Shop again</Link>}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Referrals & rewards ---------------- */
export function Referrals() {
  const state = useAppState();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const code = state.user?.referralCode ?? "LUNE7";
  const link = `https://lune7.vercel.app/sign-up?ref=${code}`;

  const share = async () => {
    const text = `Join me on Lune7 — money you can trace. Use my code ${code}: ${link}`;
    if (navigator.share) { try { await navigator.share({ title: "Lune7", text }); } catch { /* dismissed */ } }
    else {
      try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* blocked */ }
    }
  };

  return (
    <div>
      <PageHead title="Referrals" sub="₦1,000 for you and ₦1,000 for your friend — paid only after they finish KYC and make a first transaction. Self-referrals are blocked." />
      {error && <Banner tone="error">{error}</Banner>}
      {notice && <Banner tone="lime">{notice}</Banner>}
      <section className="balance-card" aria-label="Your referral code">
        <div className="balance-label">Your referral code</div>
        <p style={{ fontSize: 46, fontWeight: 850, letterSpacing: "0.04em", marginTop: 10 }}>{code}</p>
        <p style={{ color: "#bfe6d2", marginTop: 6, wordBreak: "break-all" }}>{link}</p>
        <div className="balance-actions">
          <button type="button" className="btn btn-lime btn-sm" onClick={share}>{copied ? "Copied ✓" : "Share invite"}</button>
          <button type="button" className="btn btn-sm" style={{ background: "rgba(255,255,255,0.16)" }} onClick={async () => {
            try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* blocked */ }
          }}>Copy code</button>
        </div>
      </section>
      <section className="card" style={{ marginTop: 18 }} aria-label="Your referrals">
        <h2 style={{ fontSize: 19, marginBottom: 10 }}>Your people</h2>
        {state.referrals.length === 0 && <p style={{ color: "var(--muted)" }}>No referrals yet — share your code to start.</p>}
        {state.referrals.map((r) => (
          <div key={r.id} className="kv">
            <span>{r.name} · {r.stage.replace("-", " ")}</span>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span>{money(r.rewardMinor, "NGN")}</span>
              {r.stage === "kyc-done" && (
                <button type="button" className="chip" onClick={async () => {
                  setError("");
                  try { await services.account.claimReferral(r.id); setNotice(`Reward claimed — ${money(r.rewardMinor, "NGN")} is in your wallet.`); }
                  catch (e) { setError(e instanceof Error ? e.message : "Could not claim yet."); }
                }}>Claim</button>
              )}
              {r.stage === "rewarded" && <StatusPill status="successful" />}
            </span>
          </div>
        ))}
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 14, lineHeight: 1.6 }}>
          Rewards unlock after KYC + first transaction so the programme pays for real users, not sign-up farms.
        </p>
      </section>
    </div>
  );
}

export function Rewards() {
  const state = useAppState();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const valueMinor = Math.floor(state.rewardsPoints / 100) * 1000;

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const tx = await services.account.redeemRewards(pin);
      setNotice(`Redeemed into your wallet — reference ${tx.reference}.`);
      setPinOpen(false);
    } catch (e) { setError(e instanceof Error ? e.message : "Redemption failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHead title="Rewards" sub="Cashback points on everyday spending, credited after settlement — never promised before it is real." />
      {error && <Banner tone="error">{error}</Banner>}
      {notice && <Banner tone="lime">{notice}</Banner>}
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="balance-card" aria-label="Points balance">
          <div className="balance-label">★ Points balance</div>
          <p style={{ fontSize: 52, fontWeight: 850, marginTop: 10 }}>{state.rewardsPoints.toLocaleString()}</p>
          <p style={{ color: "#bfe6d2", marginTop: 6 }}>Worth {money(valueMinor, "NGN")} · ₦10 per 100 points · minimum 1,000 to redeem</p>
          <div className="balance-actions">
            <button type="button" className="btn btn-lime btn-sm" disabled={state.rewardsPoints < 1000} onClick={() => setPinOpen(true)}>
              {state.rewardsPoints < 1000 ? `Earn ${1000 - state.rewardsPoints} more points to redeem` : `Redeem ${money(valueMinor, "NGN")}`}
            </button>
          </div>
        </section>
        <section className="card" aria-label="How rewards work">
          <h2 style={{ fontSize: 19, marginBottom: 12 }}>How it works</h2>
          {[
            ["Earn", "Points on bills, card spend and gift cards, credited after the transaction settles."],
            ["Track", "Every credit and redemption appears in history with a reference."],
            ["Redeem", "Convert points to naira in your wallet, any time you pass 1,000."],
            ["Refer", "₦1,000 per friend who finishes KYC and transacts."],
          ].map(([k, v]) => <div key={k} className="kv"><span>{k}</span><span style={{ fontWeight: 550, maxWidth: 340 }}>{v}</span></div>)}
          <Link href="/app/referrals" style={{ fontWeight: 700, display: "inline-block", marginTop: 14 }}>Invite friends →</Link>
        </section>
      </div>
      <PinSheet open={pinOpen} sub={`Redeeming ${state.rewardsPoints.toLocaleString()} points for ${money(valueMinor, "NGN")}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

/* ---------------- Analytics & budgets ---------------- */
export function Analytics() {
  const state = useAppState();
  const [range, setRange] = useState<"month" | "3" | "6" | "year">("month");
  const [budgetDraft, setBudgetDraft] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState("");

  const spendByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of state.transactions) {
      if (t.currency === "NGN" && t.amountMinor < 0 && t.status === "successful")
        map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amountMinor));
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [state.transactions]);
  const total = spendByCategory.reduce((a, [, v]) => a + v, 0);
  const max = Math.max(1, ...spendByCategory.map(([, v]) => v));
  const colours = ["#063f2e", "#0b6b45", "#00a86b", "#16c784", "#7ed3a8", "#b7f04a", "#0b6b45", "#00a86b"];
  const rangeLabel = { month: "This month", "3": "Last 3 months", "6": "Last 6 months", year: "This year" }[range];

  return (
    <div>
      <PageHead title="Spending analytics" sub="Thick bars, honest totals — categorised automatically, correctable from any receipt."
        action={<Link href="/app/categories" className="btn btn-ghost btn-sm">Categories →</Link>} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <Segmented label="Range" value={range} onChange={setRange} options={[
          { value: "month", label: "This month" }, { value: "3", label: "3 months" },
          { value: "6", label: "6 months" }, { value: "year", label: "Year" },
        ]} />
        <p style={{ color: "var(--muted)" }}>{rangeLabel} · total spend <strong style={{ color: "var(--ink)" }}>{money(total, "NGN")}</strong></p>
      </div>

      {spendByCategory.length === 0 ? (
        <EmptyState title="No spending to analyse yet" body="Pay a bill or send money and your patterns will chart themselves here." />
      ) : (
        <>
          <section className="card" aria-label="Spending by category chart">
            <div className="bars">
              {spendByCategory.slice(0, 8).map(([name, value], i) => (
                <div key={name} className="bar-col">
                  <div className="bar" style={{ height: `${Math.max(9, (value / max) * 100)}%`, background: colours[i % colours.length] }}>
                    <span>{Math.round((value / Math.max(1, total)) * 100)}%</span>
                  </div>
                  <span className="bar-label">{name}</span>
                </div>
              ))}
            </div>
          </section>
          <div className="grid grid-4" style={{ marginTop: 16 }}>
            {spendByCategory.slice(0, 4).map(([name, value]) => (
              <section key={name} className="card" aria-label={`${name} total`}>
                <p style={{ color: "var(--muted)", fontWeight: 650, fontSize: 13 }}>{name}</p>
                <p style={{ fontSize: 24, fontWeight: 850, marginTop: 6 }}>{money(value, "NGN")}</p>
                <p style={{ color: "var(--primary)", fontWeight: 700, fontSize: 13, marginTop: 4 }}>{Math.round((value / Math.max(1, total)) * 100)}% of spend</p>
              </section>
            ))}
          </div>
        </>
      )}

      <section className="card" style={{ marginTop: 20 }} aria-label="Budgets">
        <div className="section-title" style={{ marginTop: 0 }}><h2>Budgets</h2></div>
        {saved && <Banner tone="lime">{saved}</Banner>}
        {state.budgets.map((b) => {
          const spent = spendByCategory.find(([n]) => n === b.category)?.[1] ?? 0;
          const pct = Math.min(100, Math.round((spent / b.limitMinor) * 100));
          return (
            <div key={b.category} style={{ padding: "14px 0", borderBottom: "1px solid var(--hairline)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                <strong>{b.category}</strong>
                <span style={{ color: pct >= 90 ? "var(--error)" : "var(--muted)", fontWeight: 650 }}>
                  {money(spent, "NGN")} of {money(b.limitMinor, "NGN")} · {pct}%
                </span>
              </div>
              <ProgressBar value={pct} label={`${b.category} budget used`} />
              <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                <input className="input" style={{ width: 180, padding: "10px 14px" }} inputMode="decimal"
                  aria-label={`New ${b.category} budget in naira`} placeholder="New limit ₦"
                  value={budgetDraft[b.category] ?? ""} onChange={(e) => setBudgetDraft({ ...budgetDraft, [b.category]: e.target.value })} />
                <button type="button" className="btn btn-ghost btn-sm" disabled={!parseAmount(budgetDraft[b.category] ?? "")}
                  onClick={async () => {
                    await services.account.setBudget(b.category, parseAmount(budgetDraft[b.category]));
                    setSaved(`${b.category} budget updated.`);
                    setBudgetDraft({ ...budgetDraft, [b.category]: "" });
                  }}>
                  Update budget
                </button>
                {pct >= 90 && <span style={{ color: "var(--error)", fontWeight: 650, fontSize: 14 }}>Close to the limit — we will warn before you cross it.</span>}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
