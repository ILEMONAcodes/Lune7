"use client";

import { useState } from "react";
import type { Nav } from "@/lib/types";
import { CARDS, CATEGORIES, ESIM_DESTINATIONS, GIFT_BRANDS, SUBSCRIPTIONS, type PurposeCard } from "@/lib/data";
import { ngn, SAMPLE_USD_NGN, usd } from "@/lib/format";
import { Mark } from "./Logo";
import {
  Amount, Chip, CopyButton, Field, Mascot, PinSheet, PrimaryButton, Receipt,
  Screen, Segmented, Sheet, SlideToConfirm, Toggle,
} from "./ui";

export function VirtualCard({ card, frozen = false, big = false }: { card: PurposeCard; frozen?: boolean; big?: boolean }) {
  return (
    <div className={`vcard vcard-${card.variant} ${frozen ? "frozen" : ""} ${big ? "vcard-big" : ""}`}>
      <div className="row-between light">
        <span className="vcard-brand"><Mark size={26} reversed /> Lune7</span>
        <span className="vcard-purpose">{card.label}</span>
      </div>
      <div className="vcard-chip" aria-hidden />
      <div className="vcard-number">5355 •••• •••• {card.last4}</div>
      <div className="row-between light">
        <span>{card.purpose}</span>
        <strong>{usd(card.balance).main}{usd(card.balance).cents}</strong>
      </div>
      {frozen && <div className="frost-label">❄ Frozen</div>}
    </div>
  );
}

export function Cards({ nav }: { nav: Nav }) {
  const [active, setActive] = useState(0);
  const [frozen, setFrozen] = useState<Record<string, boolean>>({});
  const card = CARDS[active];
  return (
    <Screen nav={nav}>
      <div className="row-between">
        <h1 className="display-sm">Cards</h1>
        <button className="chip active" onClick={() => nav.go("create-card")}>+ New card</button>
      </div>
      <p className="subcopy">Purpose-based dollar cards, each with its own limit.</p>
      <div className="card-carousel" role="listbox" aria-label="Your cards">
        {CARDS.map((c, i) => (
          <button key={c.id} role="option" aria-selected={i === active}
            className={i === active ? "carousel-item active" : "carousel-item"}
            onClick={() => setActive(i)}>
            <VirtualCard card={c} frozen={!!frozen[c.id]} />
          </button>
        ))}
      </div>
      <div className="pagination" aria-hidden>
        {CARDS.map((c, i) => <span key={c.id} className={i === active ? "dash" : "dot"} />)}
      </div>
      <div className="chip-row centre">
        <Chip onClick={() => setFrozen({ ...frozen, [card.id]: !frozen[card.id] })}>
          {frozen[card.id] ? "Unfreeze" : "Freeze"}
        </Chip>
        <Chip onClick={() => nav.go("card-detail")}>Fund</Chip>
        <Chip onClick={() => nav.go("card-settings")}>Settings</Chip>
      </div>
      <button className="menu-row" onClick={() => nav.go("subscriptions")}>
        <span className="tx-icon" aria-hidden>↺</span>
        <span className="tx-main">
          <span className="row-title">Subscriptions</span>
          <span className="row-sub">Netflix renews in 3 days — card is short</span>
        </span>
        <span className="badge static">1</span>
      </button>
      <p className="fine-print">Card numbers are shown through our issuer and never stored by Lune7.</p>
    </Screen>
  );
}

export function CreateCard({ nav }: { nav: Nav }) {
  const [purpose, setPurpose] = useState("Shopping");
  const [label, setLabel] = useState("");
  const [limit, setLimit] = useState(200);
  const [funding, setFunding] = useState(50);
  const [pinOpen, setPinOpen] = useState(false);
  const [done, setDone] = useState(false);
  const creationFee = 1500;
  const fxFee = Math.round(funding * SAMPLE_USD_NGN * 0.01);
  const total = funding * SAMPLE_USD_NGN + fxFee + creationFee;
  if (done) {
    return (
      <Screen nav={nav} title="Card created">
        <div className="pop-in">
          <VirtualCard big card={{ id: "new", label: label || purpose, purpose, balance: funding, last4: "1187", variant: "vivid", limit }} />
        </div>
        <Receipt nav={nav} title="Your card is live" reference="LN7-CARD-1187" goTo="cards" cta="See my cards"
          rows={[["Purpose", purpose], ["Monthly limit", `$${limit}`], ["Funded", `$${funding}`], ["Total debited", ngn(total)]]} />
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Create a dollar card" hideNav>
      <div className="chip-row wrap">
        {["Subscriptions", "Ads", "Shopping", "Travel", "Software"].map((p) => (
          <Chip key={p} active={purpose === p} onClick={() => setPurpose(p)}>{p}</Chip>
        ))}
      </div>
      <Field label="Card label" value={label} onChange={setLabel} placeholder={purpose} />
      <div className="limit-editor">
        <div className="row-sub">Monthly limit — drag the number or tap to type</div>
        <div className="limit-value">${limit}</div>
        <input type="range" min={20} max={1000} step={10} value={limit}
          onChange={(e) => setLimit(Number(e.target.value))} aria-label="Monthly limit in dollars" />
      </div>
      <div className="row-sub">Fund it now</div>
      <div className="chip-row">
        {[25, 50, 100, 200].map((v) => (
          <Chip key={v} active={funding === v} onClick={() => setFunding(v)}>${v}</Chip>
        ))}
      </div>
      <dl className="detail-list">
        <div className="row-between"><dt>Rate</dt><dd>₦{SAMPLE_USD_NGN.toLocaleString()}/$</dd></div>
        <div className="row-between"><dt>Funding</dt><dd>{ngn(funding * SAMPLE_USD_NGN)}</dd></div>
        <div className="row-between"><dt>FX fee (1%)</dt><dd>{ngn(fxFee)}</dd></div>
        <div className="row-between"><dt>Creation fee</dt><dd>{ngn(creationFee)}</dd></div>
        <div className="row-between total"><dt>Total</dt><dd>{ngn(total)}</dd></div>
      </dl>
      <SlideToConfirm label={`Slide to create · ${ngn(total)}`} onConfirm={() => setPinOpen(true)} />
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setDone(true); }} />
    </Screen>
  );
}

export function CardDetail({ nav }: { nav: Nav }) {
  const [frozen, setFrozen] = useState(false);
  const [sheet, setSheet] = useState<"fund" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("50");
  const card = CARDS[0];
  return (
    <Screen nav={nav} title={card.label}>
      <div className="pop-in"><VirtualCard card={card} frozen={frozen} big /></div>
      <div className="chip-row centre">
        <Chip onClick={() => setSheet("fund")}>Fund</Chip>
        <Chip onClick={() => setSheet("withdraw")}>Withdraw</Chip>
        <Chip active={frozen} onClick={() => setFrozen(!frozen)}>{frozen ? "Unfreeze" : "Freeze"}</Chip>
        <Chip onClick={() => nav.go("card-settings")}>Settings</Chip>
      </div>
      <div className="info-note warn">
        <strong>Declined:</strong> Netflix $12.99 — insufficient card balance. Top up before the renewal in 3 days. Repeated declines can get a card restricted by the issuer.
      </div>
      <h3>Card activity</h3>
      {[
        ["Spotify", "Yesterday", "-$6.99"],
        ["iCloud+", "Mon", "-$2.99"],
        ["Funded from wallet", "Sun", "+$50.00"],
      ].map(([t, when, amt]) => (
        <div key={t} className="menu-row static">
          <span className="tx-icon" aria-hidden>▭</span>
          <span className="tx-main"><span className="row-title">{t}</span><span className="row-sub">{when}</span></span>
          <span className="tx-amt">{amt}</span>
        </div>
      ))}
      <button className="btn-quiet danger-text">Close this card</button>
      <Sheet open={sheet !== null} title={sheet === "fund" ? "Fund card" : "Withdraw to wallet"} onClose={() => setSheet(null)}>
        <Field label="Amount (USD)" value={amount} onChange={setAmount} inputMode="numeric" />
        <dl className="detail-list">
          <div className="row-between"><dt>Rate</dt><dd>₦{SAMPLE_USD_NGN.toLocaleString()}/$</dd></div>
          <div className="row-between"><dt>{sheet === "fund" ? "You pay" : "You receive"}</dt>
            <dd>{ngn(Math.round((Number(amount) || 0) * SAMPLE_USD_NGN * (sheet === "fund" ? 1.01 : 0.99)))}</dd></div>
          <div className="row-between"><dt>Fee</dt><dd>1% · shown before you confirm</dd></div>
        </dl>
        <PrimaryButton onClick={() => setSheet(null)}>{sheet === "fund" ? "Fund card" : "Withdraw"}</PrimaryButton>
      </Sheet>
    </Screen>
  );
}

export function CardSettings({ nav }: { nav: Nav }) {
  const [limit, setLimit] = useState(120);
  return (
    <Screen nav={nav} title="Card settings">
      <div className="row-sub">Card PIN</div>
      <div className="pin-glyphs" aria-label="PIN ending 4417">
        {["7", "7", "◐", "7"].map((g, i) => <span key={i} aria-hidden>{g}</span>)}
      </div>
      <div className="limit-editor">
        <div className="row-sub">Weekly limit — drag the number or tap to type</div>
        <div className="limit-value">${limit}</div>
        <input type="range" min={10} max={500} step={5} value={limit}
          onChange={(e) => setLimit(Number(e.target.value))} aria-label="Weekly limit in dollars" />
      </div>
      <Toggle label="Online payments" sub="Websites and subscriptions" initial />
      <Toggle label="Renewal reminders" sub="Warn me 3 days before a renewal if balance is short" initial />
      <Toggle label="ATM withdrawals" sub="Virtual cards can't use ATMs" />
      <PrimaryButton onClick={() => nav.go("cards")}>Save settings</PrimaryButton>
    </Screen>
  );
}

export function Subscriptions({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="Subscriptions">
      <p className="subcopy">Detected recurring charges. We remind you 3 days before renewal if the card balance is short.</p>
      {SUBSCRIPTIONS.map((s) => (
        <div key={s.name} className={s.warn ? "menu-row static warn-row" : "menu-row static"}>
          <span className="avatar">{s.name[0]}</span>
          <span className="tx-main">
            <span className="row-title">{s.name}</span>
            <span className="row-sub">Renews {s.renews} · {s.card} card{s.warn ? " · balance short ⚠" : ""}</span>
          </span>
          <span className="tx-amt">${s.amount}</span>
        </div>
      ))}
      <PrimaryButton onClick={() => nav.go("card-detail")}>Top up Subscriptions card</PrimaryButton>
    </Screen>
  );
}

/* ---------------- Gift cards ---------------- */

export function GiftCards({ nav }: { nav: Nav }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const list = GIFT_BRANDS.filter((b) =>
    (cat === "All" || b.category === cat) && b.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <Screen nav={nav} title="Gift cards">
      <label className="search-field">
        <span aria-hidden>⌕</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search brands" aria-label="Search brands" />
      </label>
      <div className="chip-row wrap">
        {["All", "Tech", "Gaming", "Shopping", "Streaming"].map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
        ))}
      </div>
      <div className="brand-grid">
        {list.map((b) => (
          <button key={b.name} className="brand-card" onClick={() => nav.go("gift-buy")}>
            <span className="brand-initial" aria-hidden>{b.name[0]}</span>
            <strong>{b.name}</strong>
            <span className="row-sub">{b.country} · from ₦{b.rate.toLocaleString()}/$</span>
          </button>
        ))}
      </div>
      <button className="menu-row" onClick={() => nav.go("my-gift-cards")}>
        <span className="tx-icon" aria-hidden>★</span>
        <span className="tx-main"><span className="row-title">My gift cards</span><span className="row-sub">2 cards · codes encrypted</span></span>
        <span aria-hidden>›</span>
      </button>
      <button className="menu-row" onClick={() => nav.go("sell-gift-card")}>
        <span className="tx-icon" aria-hidden>⇄</span>
        <span className="tx-main"><span className="row-title">Sell a gift card</span><span className="row-sub">Live rates · payout to wallet</span></span>
        <span aria-hidden>›</span>
      </button>
    </Screen>
  );
}

export function GiftBuy({ nav }: { nav: Nav }) {
  const [denom, setDenom] = useState(25);
  const [qty, setQty] = useState(1);
  const [pinOpen, setPinOpen] = useState(false);
  const [step, setStep] = useState<"buy" | "reveal">("buy");
  const [revealed, setRevealed] = useState(false);
  const rate = 1420;
  const total = denom * qty * rate;
  if (step === "reveal") {
    return (
      <Screen nav={nav} title="Your gift card">
        <div className="gift-reveal pop-in">
          <div className="brand-initial big" aria-hidden>A</div>
          <h3>Apple · ${denom} · US</h3>
          <button className="code-box" onClick={() => setRevealed(!revealed)} aria-label={revealed ? "Hide code" : "Reveal code"}>
            {revealed ? "X7K2-9PLM-Q4RD-88TZ" : "Tap to reveal code"}
          </button>
          {revealed && <CopyButton text="X7K2-9PLM-Q4RD-88TZ" label="Copy code" />}
          <p className="fine-print">Codes are encrypted and revealed only to you, the buyer.</p>
        </div>
        <Receipt nav={nav} title="Purchase successful" reference="LN7-GC-5521" goTo="my-gift-cards" cta="See my gift cards"
          rows={[["Brand", "Apple (US)"], ["Value", `$${denom} × ${qty}`], ["Rate", `₦${rate.toLocaleString()}/$`], ["Paid", ngn(total)]]} />
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Apple gift card" hideNav>
      <div className="row-sub">Denomination (USD)</div>
      <div className="chip-row wrap">
        {[10, 15, 25, 50, 100].map((d) => (
          <Chip key={d} active={denom === d} onClick={() => setDenom(d)}>${d}</Chip>
        ))}
      </div>
      <div className="row-between">
        <span className="row-title">Quantity</span>
        <span className="stepper">
          <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
          <strong>{qty}</strong>
          <button onClick={() => setQty(Math.min(5, qty + 1))} aria-label="Increase quantity">+</button>
        </span>
      </div>
      <dl className="detail-list">
        <div className="row-between"><dt>Rate</dt><dd>₦{rate.toLocaleString()}/$</dd></div>
        <div className="row-between"><dt>Country</dt><dd>United States</dd></div>
        <div className="row-between total"><dt>Total</dt><dd>{ngn(total)}</dd></div>
      </dl>
      <SlideToConfirm label={`Slide to buy · ${ngn(total)}`} onConfirm={() => setPinOpen(true)} />
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setStep("reveal"); }} />
    </Screen>
  );
}

export function MyGiftCards({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="My gift cards">
      {[
        ["Apple", "$25 · US", "Bought today", "A"],
        ["Steam", "$20 · US", "Bought 12 Dec", "S"],
      ].map(([brand, value, when, initial]) => (
        <button key={brand} className="menu-row" onClick={() => nav.go("gift-buy")}>
          <span className="brand-initial" aria-hidden>{initial}</span>
          <span className="tx-main"><span className="row-title">{brand}</span><span className="row-sub">{value} · {when}</span></span>
          <span aria-hidden>›</span>
        </button>
      ))}
      <div className="info-note">Tap a card and enter your PIN to reveal its code. Codes never leave your account.</div>
    </Screen>
  );
}

/* ---------------- eSIM ---------------- */

export function Esim({ nav }: { nav: Nav }) {
  const [query, setQuery] = useState("");
  const list = ESIM_DESTINATIONS.filter((d) => d.country.toLowerCase().includes(query.toLowerCase()));
  return (
    <Screen nav={nav} title="eSIM for travel">
      <label className="search-field">
        <span aria-hidden>⌕</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where are you going?" aria-label="Search destinations" />
      </label>
      {list.map((d) => (
        <button key={d.country} className="menu-row" onClick={() => nav.go("esim-detail")}>
          <span className="flag-chip" aria-hidden>{d.flag}</span>
          <span className="tx-main">
            <span className="row-title">{d.country}</span>
            <span className="row-sub">{d.plans} · from {ngn(d.from)}</span>
          </span>
          <span aria-hidden>›</span>
        </button>
      ))}
    </Screen>
  );
}

export function EsimDetail({ nav }: { nav: Nav }) {
  const [plan, setPlan] = useState("5GB · 30 days · ₦24,500");
  const [checked, setChecked] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  if (installed) {
    return (
      <Screen nav={nav} title="eSIM ready">
        <div className="qr-card pop-in">
          <div className="qr" aria-label="Install QR code (sample)">
            {Array.from({ length: 81 }).map((_, i) => (
              <i key={i} className={(i * 7 + 3) % 3 === 0 ? "on" : ""} />
            ))}
          </div>
          <div className="row-sub">Scan to install · United Kingdom</div>
          <div className="mono">LPA:1$lune7.example$UK-5GB-2210</div>
          <CopyButton text="LPA:1$lune7.example$UK-5GB-2210" label="Copy activation code" />
        </div>
        <h3>Data usage</h3>
        <div className="usage-bar"><span style={{ width: "18%" }} /></div>
        <div className="row-between"><span className="row-sub">0.9GB used</span><span className="row-sub">4.1GB left · 27 days</span></div>
        <PrimaryButton onClick={() => nav.go("home")}>Done</PrimaryButton>
        <button className="btn-quiet" onClick={() => nav.go("esim")}>Top up data</button>
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="United Kingdom eSIM" hideNav>
      <div className="plan-grid">
        {["1GB · 7 days · ₦8,500", "3GB · 30 days · ₦16,900", "5GB · 30 days · ₦24,500", "10GB · 30 days · ₦39,000"].map((p) => (
          <button key={p} className={plan === p ? "plan active" : "plan"} onClick={() => setPlan(p)}>{p}</button>
        ))}
      </div>
      <div className="info-note">
        {checked
          ? "✓ This device supports eSIM. You can install before you travel and it activates on arrival."
          : "We check device compatibility before you pay — no refunds needed for unsupported phones."}
      </div>
      {!checked
        ? <PrimaryButton onClick={() => setChecked(true)}>Check my device</PrimaryButton>
        : <SlideToConfirm label={`Slide to buy · ${plan.split("· ")[2]}`} onConfirm={() => setPinOpen(true)} />}
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setInstalled(true); }} />
    </Screen>
  );
}

/* ---------------- Rewards / analytics / budgets ---------------- */

export function Rewards({ nav }: { nav: Nav }) {
  const [redeemed, setRedeemed] = useState(false);
  return (
    <Screen nav={nav} title="Rewards">
      <section className="balance-card pop-in">
        <div className="row-sub light">Cashback balance</div>
        <Amount value={redeemed ? 0 : 4250} size={44} />
        <div className="balance-meta">
          <span className="wallet-pill">1,240 points</span>
          <span className="trend">Gold tier</span>
        </div>
      </section>
      <p className="fine-print">Rewards are credited only after the qualifying transaction settles.</p>
      <PrimaryButton disabled={redeemed} onClick={() => setRedeemed(true)}>
        {redeemed ? "Redeemed to wallet ✓" : "Redeem ₦4,250 to wallet"}
      </PrimaryButton>
      <h3>Earn history</h3>
      {[
        ["Electricity cashback", "+₦350", "Settled"],
        ["Airtime cashback", "+₦70", "Settled"],
        ["Referral reward", "+₦1,000", "Settled"],
        ["Gift card cashback", "+₦830", "Pending settlement"],
      ].map(([t, amt, sub]) => (
        <div key={t} className="menu-row static">
          <span className="tx-icon" aria-hidden>★</span>
          <span className="tx-main"><span className="row-title">{t}</span><span className="row-sub">{sub}</span></span>
          <span className="tx-amt credit">{amt}</span>
        </div>
      ))}
    </Screen>
  );
}

export function Analytics({ nav }: { nav: Nav }) {
  const [range, setRange] = useState<"This Month" | "Last Month" | "This Year">("This Month");
  const bars = [
    { label: "Week 1", value: 85400, colour: "#7ED3A8" },
    { label: "Week 2", value: 124800, colour: "#00A86B" },
    { label: "Week 3", value: 186400, colour: "#0B6B45" },
    { label: "Week 4", value: 120400, colour: "#063F2E" },
  ];
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <Screen nav={nav} title="Spending analytics">
      <Segmented options={["This Month", "Last Month", "This Year"] as const} value={range} onChange={setRange} />
      <div className="centre">
        <div className="row-sub">Total spending</div>
        <Amount value={range === "This Year" ? 2850500 : 517000} size={46} />
        <div className="trend-dark">↘ 8.2% vs last month</div>
      </div>
      <div className="chart-card">
        <div className="row-between"><strong>Weekly spending</strong><span className="row-sub">Monthly ⌄</span></div>
        <div className="bars" key={range}>
          {bars.map((b, i) => (
            <div key={b.label} className="bar-col">
              <div className="bar" style={{ height: `${(b.value / max) * 100}%`, background: b.colour, animationDelay: `${i * 70}ms` }}>
                <span>{ngn(b.value)}</span>
              </div>
              <small>{b.label}</small>
            </div>
          ))}
        </div>
      </div>
      <h3>Spending by category</h3>
      <div className="cat-grid">
        {CATEGORIES.map((c) => (
          <div key={c.name} className="cat-card">
            <span className="cat-dot" style={{ background: c.colour }} aria-hidden />
            <strong>{c.name}</strong>
            <span className="row-sub">{c.pct}%</span>
            <span className="cat-amt">{ngn(c.amount)}</span>
          </div>
        ))}
      </div>
      <PrimaryButton onClick={() => nav.go("budgets")}>Manage budgets</PrimaryButton>
    </Screen>
  );
}

export function Budgets({ nav }: { nav: Nav }) {
  const [editOpen, setEditOpen] = useState(false);
  const [foodBudget, setFoodBudget] = useState(120000);
  const rows = [
    { name: "Food", spent: 99768, budget: foodBudget },
    { name: "Shopping", spent: 85515, budget: 80000 },
    { name: "Transport", spent: 57010, budget: 90000 },
    { name: "Bills", spent: 42758, budget: 60000 },
  ];
  return (
    <Screen nav={nav} title="Budgets">
      <p className="subcopy">Monthly budgets per category. We warn you before you cross the line, not after.</p>
      {rows.map((r) => {
        const pct = Math.min(100, Math.round((r.spent / r.budget) * 100));
        const over = r.spent > r.budget;
        return (
          <button key={r.name} className="budget-row" onClick={() => setEditOpen(true)}>
            <span className="row-between">
              <strong>{r.name}</strong>
              <span className={over ? "over-text" : "row-sub"}>
                {ngn(r.spent)} of {ngn(r.budget)}{over ? " · over budget" : ""}
              </span>
            </span>
            <span className="usage-bar"><span className={over ? "over" : ""} style={{ width: `${pct}%` }} /></span>
          </button>
        );
      })}
      <div className="empty-state small">
        <Mascot variant="coin" size={56} />
        <p>Tap a budget to edit it. Correcting a category updates budgets instantly.</p>
      </div>
      <Sheet open={editOpen} title="Edit Food budget" onClose={() => setEditOpen(false)}>
        <div className="limit-editor">
          <div className="limit-value">{ngn(foodBudget)}</div>
          <input type="range" min={40000} max={250000} step={5000} value={foodBudget}
            onChange={(e) => setFoodBudget(Number(e.target.value))} aria-label="Food budget" />
        </div>
        <PrimaryButton onClick={() => setEditOpen(false)}>Save budget</PrimaryButton>
      </Sheet>
    </Screen>
  );
}
