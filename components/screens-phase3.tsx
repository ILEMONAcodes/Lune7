"use client";

import { useEffect, useState } from "react";
import type { Nav } from "@/lib/types";
import { GADGETS, GIFT_BRANDS, PEOPLE, POCKETS, USER } from "@/lib/data";
import { ngn, SAMPLE_USD_NGN } from "@/lib/format";
import {
  Amount, Chip, CopyButton, Field, Keypad, Mascot, PinSheet, PrimaryButton,
  Receipt, Screen, Segmented, Sheet, SlideToConfirm, StatusChip, Timeline, Toggle,
} from "./ui";

/* ---------------- Wallets / USD / convert ---------------- */

export function Wallets({ nav }: { nav: Nav }) {
  const [active, setActive] = useState<"NGN" | "USD">("NGN");
  return (
    <Screen nav={nav} title="Wallets">
      <Segmented options={["NGN", "USD"] as const} value={active} onChange={setActive} />
      {active === "NGN" ? (
        <section className="balance-card pop-in" key="ngn">
          <div className="row-sub light">Naira wallet</div>
          <Amount value={USER.ngnBalance} size={46} />
          <div className="balance-meta"><span className="wallet-pill">{USER.accountNumber}</span></div>
          <div className="balance-actions">
            <button onClick={() => nav.go("send")}>↗ Send</button>
            <button onClick={() => nav.go("convert")}>⇄ Convert</button>
          </div>
        </section>
      ) : (
        <section className="balance-card usd pop-in" key="usd">
          <div className="row-sub light">USD wallet</div>
          <Amount value={USER.usdBalance} currency="USD" size={46} />
          <div className="balance-meta">
            <span className="wallet-pill">≈ {ngn(Math.round(USER.usdBalance * SAMPLE_USD_NGN))}</span>
            <span className="trend">▲ 2.1% this month</span>
          </div>
          <div className="balance-actions">
            <button onClick={() => nav.go("usd-wallet")}>Receive</button>
            <button onClick={() => nav.go("convert")}>⇄ Convert</button>
          </div>
        </section>
      )}
      <div className="row-between section-head"><h3>Total across wallets</h3><strong>{ngn(1155750)}</strong></div>
      <p className="fine-print">NGN and USD balances are separate. Conversion always needs an accepted quote with an expiry time.</p>
      <button className="menu-row" onClick={() => nav.go("pockets")}>
        <span className="tx-icon" aria-hidden>◐</span>
        <span className="tx-main"><span className="row-title">Savings pockets</span><span className="row-sub">4 pockets · ₦695,000 + $640 saved</span></span>
        <span aria-hidden>›</span>
      </button>
    </Screen>
  );
}

export function UsdWallet({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="USD wallet">
      <section className="balance-card usd pop-in">
        <div className="row-sub light">Available balance</div>
        <Amount value={USER.usdBalance} currency="USD" size={48} />
        <div className="balance-meta"><span className="wallet-pill">≈ {ngn(Math.round(USER.usdBalance * SAMPLE_USD_NGN))}</span></div>
        <div className="balance-actions">
          <button onClick={() => nav.go("convert")}>⇄ Convert</button>
          <button onClick={() => nav.go("cards")}>▭ Fund a card</button>
        </div>
      </section>
      <h3>Receive USD</h3>
      <dl className="detail-list">
        <div className="row-between"><dt>Account name</dt><dd>{USER.fullName}</dd></div>
        <div className="row-between"><dt>Account number</dt><dd className="mono">8841205571</dd></div>
        <div className="row-between"><dt>Routing (ACH)</dt><dd className="mono">021000021</dd></div>
        <div className="row-between"><dt>Partner bank</dt><dd>Licensed USD partner</dd></div>
      </dl>
      <div className="chip-row">
        <CopyButton text="8841205571" label="Copy account number" />
        <CopyButton text="Adaeze Okafor · 8841205571 · 021000021" label="Share details" />
      </div>
      <h3>USD activity</h3>
      {[
        ["Upwork payout", "Yesterday", "+$420.00"],
        ["Converted to NGN", "Mon", "-$100.00"],
        ["Funded Ads card", "Sun", "-$50.00"],
      ].map(([t, when, amt]) => (
        <div key={t} className="menu-row static">
          <span className="tx-icon" aria-hidden>$</span>
          <span className="tx-main"><span className="row-title">{t}</span><span className="row-sub">{when}</span></span>
          <span className="tx-amt">{amt}</span>
        </div>
      ))}
    </Screen>
  );
}

export function Convert({ nav }: { nav: Nav }) {
  const [direction, setDirection] = useState<"NGN → USD" | "USD → NGN">("NGN → USD");
  const [amount, setAmount] = useState("100000");
  const [seconds, setSeconds] = useState(45);
  const [pinOpen, setPinOpen] = useState(false);
  const [done, setDone] = useState(false);
  const value = Number(amount) || 0;
  const fee = Math.round(value * 0.01);
  const received = direction === "NGN → USD"
    ? `$${((value - fee) / SAMPLE_USD_NGN).toFixed(2)}`
    : ngn(Math.round((value - fee) * SAMPLE_USD_NGN));
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s <= 0 ? 45 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  if (done) {
    return (
      <Screen nav={nav} title="Converted">
        <Receipt nav={nav} title="Conversion successful" reference="LN7-FX-99120" goTo="wallets" cta="See my wallets"
          rows={[["Direction", direction], ["You sent", direction === "NGN → USD" ? ngn(value) : `$${value}`],
            ["Rate", `₦${SAMPLE_USD_NGN.toLocaleString()}/$`], ["Fee (1%)", direction === "NGN → USD" ? ngn(fee) : `$${fee}`],
            ["You received", received]]} />
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Convert" hideNav>
      <Segmented options={["NGN → USD", "USD → NGN"] as const} value={direction}
        onChange={(d) => { setDirection(d); setAmount(d === "NGN → USD" ? "100000" : "100"); setSeconds(45); }} />
      <p className="sentence">
        Convert <span className="sentence-amt">{direction === "NGN → USD" ? ngn(value) : `$${value}`}</span>
        {" "}to <span className="sentence-name">{received}</span>
      </p>
      <div className="rate-pin">
        <span>Rate ₦{SAMPLE_USD_NGN.toLocaleString()}/$ · fee {direction === "NGN → USD" ? ngn(fee) : `$${fee}`}</span>
        <span className={seconds <= 10 ? "quote-timer warn" : "quote-timer"}>Quote expires in 0:{String(seconds).padStart(2, "0")}</span>
      </div>
      <Keypad onKey={(k) => {
        if (k === "⌫") setAmount(amount.slice(0, -1));
        else if (k !== "." && amount.length < 9) setAmount((amount + k).replace(/^0+(?=\d)/, ""));
      }} />
      <SlideToConfirm label={`Slide to convert · get ${received}`} disabled={!value}
        onConfirm={() => setPinOpen(true)} />
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setDone(true); }} />
    </Screen>
  );
}

/* ---------------- Gift card selling / rates ---------------- */

export function SellGiftCard({ nav }: { nav: Nav }) {
  const [brand, setBrand] = useState(GIFT_BRANDS[0]);
  const [value, setValue] = useState("50");
  const [step, setStep] = useState<"price" | "upload" | "submitted">("price");
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(120);
  const payout = Math.round((Number(value) || 0) * brand.rate);
  useEffect(() => {
    if (step !== "price") return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [step]);
  const duplicate = code.trim().toUpperCase() === "USED-CODE-1234";

  if (step === "submitted") {
    return (
      <Screen nav={nav} title="Trade submitted">
        <div className="info-note">First-time seller hold: payout releases after review, usually within 30 minutes. High-value trades may be held longer — we tell you before you submit, never after.</div>
        <Receipt nav={nav} title="Under review" reference="LN7-TRADE-3318" goTo="trade-status" cta="Track this trade"
          rows={[["Brand", `${brand.name} (${brand.country})`], ["Value", `$${value}`],
            ["Locked rate", `₦${brand.rate.toLocaleString()}/$`], ["You will receive", ngn(payout)], ["Status", "Under review"]]} />
      </Screen>
    );
  }
  if (step === "upload") {
    return (
      <Screen nav={nav} title="Upload your card" hideNav>
        <div className="upload-box" aria-hidden>
          <Mascot variant="coin" size={64} />
          <span>Tap to add a photo of the card</span>
        </div>
        <Field label="Card code" value={code} onChange={setCode} placeholder="XXXX-XXXX-XXXX" />
        {duplicate && <p className="error-note">This code was already submitted and is rejected as a duplicate. Check the card and try another.</p>}
        <p className="fine-print">Try the sample duplicate code USED-CODE-1234 to see the rejection state. Reviewers approve or reject with a reason; payment follows approval only.</p>
        <PrimaryButton disabled={code.trim().length < 8 || duplicate} onClick={() => setStep("submitted")}>
          {duplicate ? "Duplicate code" : `Submit for ${ngn(payout)}`}
        </PrimaryButton>
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Sell a gift card">
      <div className="chip-row wrap">
        {GIFT_BRANDS.slice(0, 6).map((b) => (
          <Chip key={b.name} active={brand.name === b.name} onClick={() => { setBrand(b); setSeconds(120); }}>
            {b.name} · ₦{b.rate.toLocaleString()}/$
          </Chip>
        ))}
      </div>
      <Field label="Card value (USD)" value={value} onChange={setValue} inputMode="numeric" />
      <div className="payout-card pop-in">
        <div className="row-sub">You receive</div>
        <Amount value={payout} size={46} />
        <div className="row-between">
          <span>Locked rate ₦{brand.rate.toLocaleString()}/$</span>
          <span className="quote-timer">Lock expires {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
        </div>
      </div>
      <PrimaryButton disabled={!Number(value)} onClick={() => setStep("upload")}>
        Lock this rate and continue
      </PrimaryButton>
      <button className="btn-quiet" onClick={() => nav.go("rates")}>See all live rates</button>
    </Screen>
  );
}

export function TradeStatus({ nav }: { nav: Nav }) {
  const [tab, setTab] = useState<"Approved" | "Rejected">("Approved");
  return (
    <Screen nav={nav} title="Trade status">
      <Segmented options={["Approved", "Rejected"] as const} value={tab} onChange={setTab} />
      {tab === "Approved" ? (
        <div className="pop-in">
          <Timeline current={3} steps={["Submitted", "Under review", "Approved", "Paid to wallet"]} />
          <Receipt nav={nav} title="Paid to your wallet" reference="LN7-TRADE-3318"
            rows={[["Brand", "Apple (US) $50"], ["Locked rate", "₦1,420/$"], ["Paid", ngn(71000)], ["Review time", "18 minutes"]]} />
        </div>
      ) : (
        <div className="pop-in">
          <Timeline current={2} steps={["Submitted", "Under review", "Rejected"]} />
          <div className="info-note warn">
            <strong>Rejected:</strong> the code balance was $0 when checked. If you believe this is wrong, open a dispute with your purchase receipt — a human reviews it.
          </div>
          <PrimaryButton onClick={() => nav.go("sell-gift-card")}>Sell another card</PrimaryButton>
          <button className="btn-quiet" onClick={() => nav.go("profile")}>Open a dispute</button>
        </div>
      )}
    </Screen>
  );
}

export function Rates({ nav }: { nav: Nav }) {
  const [alertBrand, setAlertBrand] = useState<string | null>(null);
  const [target, setTarget] = useState("1450");
  return (
    <Screen nav={nav} title="Live rates">
      <p className="subcopy">Gift card sell rates, updated minutes ago. Set an alert and we notify you when your rate is reached.</p>
      {GIFT_BRANDS.map((b, i) => (
        <div key={b.name} className="menu-row static">
          <span className="brand-initial" aria-hidden>{b.name[0]}</span>
          <span className="tx-main">
            <span className="row-title">{b.name} ({b.country})</span>
            <span className="row-sub">₦{b.rate.toLocaleString()}/$ · {i % 3 === 0 ? "▲ 1.2% today" : i % 3 === 1 ? "▼ 0.4% today" : "— flat today"}</span>
          </span>
          <Chip onClick={() => setAlertBrand(b.name)}>Alert me</Chip>
        </div>
      ))}
      <Sheet open={alertBrand !== null} title={`Rate alert — ${alertBrand ?? ""}`} onClose={() => setAlertBrand(null)}>
        <Field label="Notify me at (₦/$)" value={target} onChange={setTarget} inputMode="numeric" />
        <Toggle label="Push notification" initial />
        <PrimaryButton onClick={() => setAlertBrand(null)}>Set alert</PrimaryButton>
      </Sheet>
    </Screen>
  );
}

/* ---------------- Savings pockets ---------------- */

export function Pockets({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="Savings pockets">
      <p className="subcopy">Move money between your own balances toward a goal. Pockets pay no interest.</p>
      {POCKETS.map((p) => {
        const pct = Math.round((p.saved / p.goal) * 100);
        return (
          <button key={p.id} className="pocket-card" onClick={() => nav.go("pocket-detail")}>
            <span className="row-between">
              <strong>{p.name}</strong>
              <span className="row-sub">{p.currency}</span>
            </span>
            <span className="pocket-amt">
              {p.currency === "NGN" ? ngn(p.saved) : `$${p.saved.toLocaleString()}`}
              <small> of {p.currency === "NGN" ? ngn(p.goal) : `$${p.goal.toLocaleString()}`}</small>
            </span>
            <span className="usage-bar"><span style={{ width: `${pct}%` }} /></span>
            <span className="row-between"><span className="row-sub">{pct}% there</span><span className="row-sub">{p.auto}</span></span>
          </button>
        );
      })}
      <PrimaryButton onClick={() => nav.go("create-pocket")}>+ New pocket</PrimaryButton>
    </Screen>
  );
}

export function CreatePocket({ nav }: { nav: Nav }) {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("500000");
  const [auto, setAuto] = useState("Weekly");
  const [colour, setColour] = useState("#00A86B");
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <Screen nav={nav} title="Pocket created">
        <div className="empty-state pop-in">
          <Mascot size={96} />
          <h3>{name || "New pocket"} is ready</h3>
          <p>Goal {ngn(Number(goal))} · auto-save {auto.toLowerCase()}. No interest — your money, set aside.</p>
          <PrimaryButton onClick={() => nav.go("pockets")}>See my pockets</PrimaryButton>
        </div>
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Create a pocket" hideNav>
      <Field label="Pocket name" value={name} onChange={setName} placeholder="e.g. Rent, School fees, Travel" />
      <Field label="Goal amount (₦)" value={goal} onChange={setGoal} inputMode="numeric" />
      <div className="row-sub">Auto-save</div>
      <div className="chip-row">
        {["Daily", "Weekly", "Monthly", "Off"].map((a) => (
          <Chip key={a} active={auto === a} onClick={() => setAuto(a)}>{a}</Chip>
        ))}
      </div>
      <div className="row-sub">Colour</div>
      <div className="chip-row">
        {["#063F2E", "#0B6B45", "#00A86B", "#B7F04A"].map((c) => (
          <button key={c} className={colour === c ? "swatch active" : "swatch"}
            style={{ background: c }} onClick={() => setColour(c)} aria-label={`Colour ${c}`} />
        ))}
      </div>
      <PrimaryButton disabled={!name.trim() || !Number(goal)} onClick={() => setDone(true)}>
        {name.trim() ? `Create ${name}` : "Name your pocket"}
      </PrimaryButton>
    </Screen>
  );
}

export function PocketDetail({ nav }: { nav: Nav }) {
  const [sheet, setSheet] = useState<"add" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("25000");
  const [saved, setSaved] = useState(420000);
  const goal = 900000;
  const pct = Math.round((saved / goal) * 100);
  return (
    <Screen nav={nav} title="Rent pocket">
      <div className="ring-wrap pop-in">
        <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`${pct}% of goal saved`}>
          <circle cx="60" cy="60" r="52" className="ring-bg" />
          <circle cx="60" cy="60" r="52" className="ring-fg"
            strokeDasharray={`${(pct / 100) * 327} 327`} />
        </svg>
        <div className="ring-centre"><strong>{pct}%</strong><span>{ngn(saved)}</span></div>
      </div>
      <p className="subcopy centre">of {ngn(goal)} · auto-save ₦25,000 every Friday · no interest</p>
      <div className="chip-row centre">
        <Chip onClick={() => setSheet("add")}>Add money</Chip>
        <Chip onClick={() => setSheet("withdraw")}>Withdraw</Chip>
      </div>
      <Toggle label="Auto-save" sub="₦25,000 every Friday from main wallet" initial />
      <h3>History</h3>
      {[
        ["Auto-save", "Fri", "+₦25,000"],
        ["Auto-save", "Last Fri", "+₦25,000"],
        ["Added manually", "2 weeks ago", "+₦100,000"],
      ].map(([t, when, amt]) => (
        <div key={t + when} className="menu-row static">
          <span className="tx-icon" aria-hidden>◐</span>
          <span className="tx-main"><span className="row-title">{t}</span><span className="row-sub">{when}</span></span>
          <span className="tx-amt credit">{amt}</span>
        </div>
      ))}
      {pct >= 100 && <div className="info-note">🎉 Goal reached — rent is covered.</div>}
      <Sheet open={sheet !== null} title={sheet === "add" ? "Add to Rent" : "Withdraw from Rent"} onClose={() => setSheet(null)}>
        <Field label="Amount (₦)" value={amount} onChange={setAmount} inputMode="numeric" />
        <PrimaryButton onClick={() => {
          const v = Number(amount) || 0;
          setSaved(sheet === "add" ? saved + v : Math.max(0, saved - v));
          setSheet(null);
        }}>
          {sheet === "add" ? `Add ${ngn(Number(amount) || 0)}` : `Withdraw ${ngn(Number(amount) || 0)}`}
        </PrimaryButton>
      </Sheet>
    </Screen>
  );
}

/* ---------------- Bill splitting ---------------- */

export function Split({ nav }: { nav: Nav }) {
  const [amount, setAmount] = useState("24000");
  const [purpose, setPurpose] = useState("dinner");
  const [picked, setPicked] = useState<string[]>(["Femi", "Ines", "Otto"]);
  const value = Number(amount) || 0;
  const share = picked.length ? Math.ceil(value / (picked.length + 1)) : value;
  const toggle = (name: string) =>
    setPicked(picked.includes(name) ? picked.filter((p) => p !== name) : [...picked, name]);
  return (
    <Screen nav={nav} title="Split a bill" hideNav>
      <p className="sentence">
        Split <span className="sentence-amt">{ngn(value)}</span> with{" "}
        <span className="sentence-name">{picked.join(", ") || "…"}</span> for{" "}
        <input className="sentence-input" value={purpose} onChange={(e) => setPurpose(e.target.value)} aria-label="Purpose" />
      </p>
      <Field label="Total amount (₦)" value={amount} onChange={setAmount} inputMode="numeric" />
      <div className="name-picker">
        {PEOPLE.map((p, i) => (
          <button key={p.name}
            className={picked.includes(p.name) ? "big-name picked" : "big-name"}
            style={{ transform: `translateX(${i % 2 ? 14 : 0}px)` }}
            onClick={() => toggle(p.name)} aria-pressed={picked.includes(p.name)}>
            <span className="name-avatar" style={{ background: p.colour }} aria-hidden>{p.name[0]}</span>
            {p.name}
            {picked.includes(p.name) && <span className="picked-check" aria-hidden>✓</span>}
          </button>
        ))}
      </div>
      <div className="info-note">
        {picked.length
          ? `Each person pays ${ngn(share)} (you included). Requests land as payment cards in chat.`
          : "Pick at least one person to split with."}
      </div>
      <PrimaryButton disabled={!picked.length || !value} onClick={() => nav.go("group-detail")}>
        {picked.length ? `Ask ${picked.length} people for ${ngn(share)}` : "Pick people first"}
      </PrimaryButton>
    </Screen>
  );
}

export function GroupDetail({ nav }: { nav: Nav }) {
  const [reminded, setReminded] = useState(false);
  const members = [
    { name: "You", status: "successful" as const, note: "Paid your share" },
    { name: "Femi Adebayo", status: "successful" as const, note: "Paid · GTBank" },
    { name: "Ines Duarte", status: "successful" as const, note: "Paid · Access Bank" },
    { name: "Otto Bello", status: "pending" as const, note: "Request seen · not paid yet" },
  ];
  return (
    <Screen nav={nav} title="Dinner split">
      <div className="centre">
        <div className="row-sub">Collected so far</div>
        <Amount value={18000} size={44} />
        <div className="row-sub">of ₦24,000 · ₦6,000 each</div>
      </div>
      <div className="usage-bar"><span style={{ width: "75%" }} /></div>
      {members.map((m) => (
        <div key={m.name} className="menu-row static">
          <span className="avatar">{m.name[0]}</span>
          <span className="tx-main"><span className="row-title">{m.name}</span><span className="row-sub">{m.note}</span></span>
          <StatusChip status={m.status} />
        </div>
      ))}
      <div className="chat-card pop-in">
        <div className="row-sub light">Payment request · in chat</div>
        <strong>You asked Otto for ₦6,000</strong>
        <span>For dinner · expires in 2 days</span>
      </div>
      <PrimaryButton disabled={reminded} onClick={() => setReminded(true)}>
        {reminded ? "Reminder sent to Otto ✓" : "Remind Otto"}
      </PrimaryButton>
    </Screen>
  );
}

/* ---------------- Gadget shop ---------------- */

export function Shop({ nav }: { nav: Nav }) {
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const list = GADGETS.filter((g) =>
    (cat === "All" || g.tag === cat) && g.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <Screen nav={nav} title="Gadget shop">
      <label className="search-field">
        <span aria-hidden>⌕</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search gadgets" aria-label="Search gadgets" />
      </label>
      <div className="chip-row wrap">
        {["All", "Phones", "Audio", "Laptops", "Wearables"].map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
        ))}
      </div>
      <div className="brand-grid">
        {list.map((g) => (
          <button key={g.id} className="gadget-card" onClick={() => nav.go("product")}>
            <span className="gadget-art" aria-hidden>{g.glyph}</span>
            <strong>{g.name}</strong>
            <span className="row-sub">{g.stock}</span>
            <span className="cat-amt">{ngn(g.price)}</span>
          </button>
        ))}
      </div>
      <p className="fine-print">Sold by Lune7 or vetted suppliers. Pay from your wallet — no instalments, no hidden fees.</p>
    </Screen>
  );
}

export function Product({ nav }: { nav: Nav }) {
  const [pinOpen, setPinOpen] = useState(false);
  const gadget = GADGETS[2];
  return (
    <Screen nav={nav} title="Product" hideNav>
      <div className="product-hero pop-in" aria-hidden>{gadget.glyph}</div>
      <h1 className="display-sm">{gadget.name}</h1>
      <Amount value={gadget.price} size={36} />
      <div className="row-sub">{gadget.stock} · delivery in 2–3 days within Lagos</div>
      <dl className="detail-list">
        <div className="row-between"><dt>Warranty</dt><dd>12 months</dd></div>
        <div className="row-between"><dt>Returns</dt><dd>7 days, unopened</dd></div>
        <div className="row-between"><dt>Delivery fee</dt><dd>{ngn(2500)}</dd></div>
        <div className="row-between total"><dt>Total from wallet</dt><dd>{ngn(gadget.price + 2500)}</dd></div>
      </dl>
      <div className="info-note">Wallet balance {ngn(Math.round(USER.ngnBalance))} — enough to cover this order.</div>
      <SlideToConfirm label={`Slide to buy · ${ngn(gadget.price + 2500)}`} onConfirm={() => setPinOpen(true)} />
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)}
        onDone={() => { setPinOpen(false); nav.go("order-tracking"); }} />
    </Screen>
  );
}

export function OrderTracking({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="Order tracking">
      <div className="menu-row static">
        <span className="gadget-art small" aria-hidden>◉</span>
        <span className="tx-main">
          <span className="row-title">AirPods Pro (2nd gen)</span>
          <span className="row-sub">Order LN7-ORD-7731 · {ngn(387500)}</span>
        </span>
        <StatusChip status="pending" />
      </div>
      <Timeline current={2} steps={["Order confirmed", "Packed", "Out for delivery", "Delivered"]} />
      <dl className="detail-list">
        <div className="row-between"><dt>Deliver to</dt><dd>14 Adeola Odeku St, VI, Lagos</dd></div>
        <div className="row-between"><dt>Expected</dt><dd>Tomorrow, before 6pm</dd></div>
        <div className="row-between"><dt>Warranty</dt><dd>12 months from delivery</dd></div>
      </dl>
      <PrimaryButton onClick={() => nav.go("shop")}>Continue shopping</PrimaryButton>
      <button className="btn-quiet" onClick={() => nav.go("profile")}>Get help with this order</button>
    </Screen>
  );
}
