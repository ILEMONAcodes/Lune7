"use client";

import { useEffect, useState } from "react";
import type { Nav } from "@/lib/types";
import { BANKS, CATEGORIES, TRANSACTIONS, USER } from "@/lib/data";
import { ngn, signedNgn } from "@/lib/format";
import { Mark, Wordmark } from "./Logo";
import {
  Amount, Chip, CopyButton, Field, Keypad, Mascot, PinSheet, PrimaryButton,
  Receipt, Screen, Segmented, Sheet, SlideToConfirm, StatusChip, Timeline,
  Toggle, TxRow,
} from "./ui";

/* ---------------- Splash / onboarding / auth ---------------- */

export function Splash({ nav }: { nav: Nav }) {
  useEffect(() => {
    const t = setTimeout(() => nav.go("onboarding"), 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="screen screen-dark splash" onClick={() => nav.go("onboarding")}>
      <div className="splash-shapes" aria-hidden>
        <Mascot variant="coin" size={44} />
        <Mascot variant="seven" size={36} />
        <Mascot variant="crescent" size={52} />
      </div>
      <div className="pop-in">
        <Wordmark size={54} reversed />
      </div>
      <p className="splash-tag">Money you can trace.</p>
      <p className="fine-print light">Prototype · sample data · no real money</p>
    </div>
  );
}

const SLIDES = [
  { title: "Hold money,\nwithout the stress", sub: "One naira wallet for transfers, bills and airtime — with a live status on every kobo.", mascot: "crescent" as const },
  { title: "Pay bills in\nunder a minute", sub: "Electricity, cable, data. We validate the meter first and refund automatically if a provider fails.", mascot: "coin" as const },
  { title: "Every naira,\nalways traceable", sub: "Pending, successful, failed or reversed — you always know where your money is.", mascot: "seven" as const },
];

export function Onboarding({ nav }: { nav: Nav }) {
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  return (
    <Screen nav={nav} hideNav>
      <div className="row-between">
        <Wordmark size={22} />
        <button className="chip" onClick={() => nav.go("home")}>Skip</button>
      </div>
      <div className="onboard-hero pop-in" key={i}>
        <Mascot variant={slide.mascot} size={150} />
      </div>
      <h1 className="display centre">{slide.title}</h1>
      <p className="subcopy centre">{slide.sub}</p>
      <div className="pagination" aria-hidden>
        {SLIDES.map((_, d) => <span key={d} className={d === i ? "dash" : "dot"} />)}
      </div>
      <PrimaryButton onClick={() => (i < 2 ? setI(i + 1) : nav.go("signup"))}>
        {i < 2 ? "Continue →" : "Get started →"}
      </PrimaryButton>
      <button className="btn-quiet" onClick={() => nav.go("home")}>Sign in</button>
    </Screen>
  );
}

export function Signup({ nav }: { nav: Nav }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const valid = name.trim().length > 1 && phone.replace(/\D/g, "").length >= 10 && email.includes("@");
  return (
    <Screen nav={nav} title="Create your account" hideNav>
      <p className="subcopy">Phone and email first. We verify you with a one-time code — no paperwork.</p>
      <Field label="Full name" value={name} onChange={setName} placeholder="Adaeze Okafor" />
      <Field label="Phone number" value={phone} onChange={setPhone} placeholder="+234 803 555 0142" inputMode="tel" />
      <Field label="Email" value={email} onChange={setEmail} placeholder="you@example.com" inputMode="email" type="email" />
      <p className="fine-print">You must be 18 or older. One verified identity per person.</p>
      <PrimaryButton disabled={!valid} onClick={() => nav.go("otp")}>
        {valid ? "Send verification code" : "Fill in your details"}
      </PrimaryButton>
    </Screen>
  );
}

export function Otp({ nav }: { nav: Nav }) {
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(42);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const press = (k: string) => {
    if (k === "⌫") return setCode(code.slice(0, -1));
    if (k === "." || code.length >= 4) return;
    const next = code + k;
    setCode(next);
    if (next.length === 4) setTimeout(() => nav.go("pin"), 350);
  };
  return (
    <Screen nav={nav} title="Verify it’s you" hideNav>
      <p className="subcopy">We sent a 4-digit code to <strong>{USER.phone}</strong>.</p>
      <div className="otp-boxes" aria-label={`${code.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={code[i] ? "otp-box filled" : "otp-box"}>{code[i] ?? ""}</span>
        ))}
      </div>
      <Keypad onKey={press} />
      <p className="fine-print centre">
        {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, "0")}` : "Didn't get it? Resend code"}
      </p>
    </Screen>
  );
}

export function SetPin({ nav }: { nav: Nav }) {
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [error, setError] = useState("");
  const press = (k: string) => {
    if (k === "⌫") return setPin(pin.slice(0, -1));
    if (k === "." || pin.length >= 4) return;
    const next = pin + k;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (confirm === null) { setConfirm(next); setPin(""); }
        else if (next === confirm) nav.go("kyc");
        else { setError("PINs don't match — try again."); setConfirm(null); setPin(""); }
      }, 300);
    }
  };
  return (
    <Screen nav={nav} title={confirm === null ? "Set your transaction PIN" : "Confirm your PIN"} hideNav>
      <p className="subcopy">You’ll use this PIN to approve every money movement.</p>
      <div className="pin-dots">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < pin.length ? "pin-dot filled" : "pin-dot"} aria-hidden>
            {i < pin.length ? "7" : ""}
          </span>
        ))}
      </div>
      {error && <p className="error-note centre">{error}</p>}
      <Keypad onKey={press} />
    </Screen>
  );
}

export function Kyc({ nav }: { nav: Nav }) {
  const [method, setMethod] = useState<"BVN" | "NIN">("BVN");
  const [value, setValue] = useState("");
  const [step, setStep] = useState<"enter" | "liveness" | "done">("enter");
  if (step === "liveness") {
    return (
      <Screen nav={nav} title="Liveness check" hideNav>
        <div className="liveness-ring pop-in"><Mascot size={110} /></div>
        <h3 className="centre">Look at the camera and blink</h3>
        <p className="subcopy centre">This confirms the {method} belongs to you. Your image is encrypted and never shared.</p>
        <PrimaryButton onClick={() => setStep("done")}>Start check</PrimaryButton>
      </Screen>
    );
  }
  if (step === "done") {
    return (
      <Screen nav={nav} title="You're verified" hideNav>
        <Receipt nav={nav} title="Tier 2 unlocked" reference="LN7-KYC-2210"
          rows={[["Identity", USER.fullName], ["Verified with", method], ["Daily limit", "₦500,000"], ["Single transfer", "₦200,000"]]}
          cta="Go to my wallet" />
      </Screen>
    );
  }
  return (
    <Screen nav={nav} title="Verify your identity" hideNav>
      <p className="subcopy">BVN or NIN, plus a quick liveness check. Higher tiers raise your limits.</p>
      <Segmented options={["BVN", "NIN"] as const} value={method} onChange={setMethod} />
      <Field label={`${method} number`} value={value} onChange={setValue} placeholder="11 digits" inputMode="numeric" />
      <div className="tier-table">
        {[["Tier 1", "Phone only", "₦50,000 / day"], ["Tier 2", "BVN or NIN + liveness", "₦500,000 / day"], ["Tier 3", "Address + ID document", "₦5,000,000 / day"]].map(([t, how, limit]) => (
          <div key={t} className={t === "Tier 2" ? "tier-row highlight" : "tier-row"}>
            <strong>{t}</strong><span>{how}</span><span>{limit}</span>
          </div>
        ))}
      </div>
      <PrimaryButton disabled={value.replace(/\D/g, "").length < 11} onClick={() => setStep("liveness")}>
        {value.replace(/\D/g, "").length < 11 ? `Enter your 11-digit ${method}` : "Continue to liveness"}
      </PrimaryButton>
    </Screen>
  );
}

/* ---------------- Home / wallet ---------------- */

export function Home({ nav }: { nav: Nav }) {
  const [hidden, setHidden] = useState(false);
  return (
    <Screen nav={nav}>
      <div className="row-between">
        <div>
          <div className="row-sub">Good morning</div>
          <div className="greeting">{USER.firstName} 👋</div>
        </div>
        <div className="head-actions">
          <button className="icon-btn" onClick={() => nav.go("notifications")} aria-label="Notifications">
            ♪<span className="badge">3</span>
          </button>
          <button className="avatar" onClick={() => nav.go("profile")} aria-label="Profile">A</button>
        </div>
      </div>

      <section className="balance-card pop-in" aria-label="Naira balance">
        <div className="row-between light">
          <span>Available balance</span>
          <button className="eye-btn" onClick={() => setHidden(!hidden)} aria-label={hidden ? "Show balance" : "Hide balance"}>
            {hidden ? "◉" : "◎"}
          </button>
        </div>
        {hidden ? <div className="amount" style={{ fontSize: 44 }}>₦••••••</div> : <Amount value={USER.ngnBalance} size={46} />}
        <div className="balance-meta">
          <span className="wallet-pill">Main wallet · {USER.accountNumber}</span>
          <span className="trend">▲ 12.5% this month</span>
        </div>
        <div className="balance-actions">
          <button onClick={() => nav.go("send")}>↗ Send money</button>
          <button onClick={() => nav.go("add-money")}>▦ Add money</button>
        </div>
      </section>

      <div className="tile-grid">
        <button className="tile tile-lime" onClick={() => nav.go("cards")}>
          <span className="tile-icon">▭</span><strong>Dollar cards</strong><span>Purpose-based · ↗</span>
        </button>
        <button className="tile tile-mint" onClick={() => nav.go("pockets")}>
          <span className="tile-icon">◐</span><strong>Savings pockets</strong><span>Rent, fees, travel · ↗</span>
        </button>
      </div>

      <div className="quick-row">
        {([
          ["airtime", "◎", "Airtime"], ["electricity", "⚡", "Power"], ["cable", "▣", "Cable"],
          ["gift-cards", "★", "Gift cards"], ["esim", "◍", "eSIM"], ["shop", "▤", "Shop"],
          ["split", "⚖", "Split"], ["convert", "⇄", "Convert"],
        ] as const).map(([id, icon, label]) => (
          <button key={id} className="quick" onClick={() => nav.go(id)}>
            <span aria-hidden>{icon}</span>{label}
          </button>
        ))}
      </div>

      <button className="usd-strip" onClick={() => nav.go("wallets")}>
        <span><strong>USD wallet</strong><small>$527.83 · ≈ ₦871,000</small></span>
        <span aria-hidden>›</span>
      </button>

      <div className="row-between section-head">
        <h3>Recent transactions</h3>
        <button className="link-btn" onClick={() => nav.go("history")}>See all</button>
      </div>
      {TRANSACTIONS.slice(0, 4).map((tx) => (
        <TxRow key={tx.id} tx={tx} onClick={() => nav.go("tx-detail")} />
      ))}
    </Screen>
  );
}

export function AddMoney({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="Add money">
      <p className="subcopy">Transfer to your dedicated account number from any bank. It lands in seconds, credited once after we verify it.</p>
      <div className="account-card pop-in">
        <Mark size={44} />
        <div className="row-sub">{USER.bank}</div>
        <div className="account-number">{USER.accountNumber}</div>
        <div className="row-title">{USER.fullName}</div>
        <div className="chip-row centre">
          <CopyButton text={USER.accountNumber} label="Copy number" />
          <CopyButton text={`${USER.bank} · ${USER.accountNumber} · ${USER.fullName}`} label="Share details" />
        </div>
      </div>
      <div className="info-note">Deposits are free. If a transfer doesn’t arrive in 10 minutes, open a support ticket from the transaction — we trace it for you.</div>
      <PrimaryButton onClick={() => nav.go("home")}>I’ve sent the money</PrimaryButton>
    </Screen>
  );
}

/* ---------------- Send flow ---------------- */

export function Send({ nav }: { nav: Nav }) {
  const [step, setStep] = useState<"who" | "amount" | "review" | "done" | "pending">("who");
  const [bank, setBank] = useState("GTBank");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("rent");
  const [pinOpen, setPinOpen] = useState(false);
  const resolved = account.replace(/\D/g, "").length >= 10;
  const value = Number(amount) || 0;
  const fee = value > 0 ? 25 : 0;

  if (step === "done" || step === "pending") {
    return (
      <Screen nav={nav} title={step === "done" ? "Sent" : "On its way"}>
        {step === "pending" && (
          <div className="info-note">The receiving bank hasn’t confirmed yet, so this stays <strong>pending</strong> — never guessed. We’ll notify you the moment it lands, and auto-reverse if it fails.</div>
        )}
        <Receipt nav={nav} title={step === "done" ? "Money sent" : "Transfer pending"} reference="LN7-884201"
          rows={[["To", "Femi Adebayo · GTBank"], ["Amount", ngn(value)], ["Fee", ngn(fee)], ["Total debited", ngn(value + fee)], ["Status", step === "done" ? "Successful" : "Pending"]]} />
        {step === "done"
          ? <button className="btn-quiet" onClick={() => setStep("pending")}>See the pending variant</button>
          : <button className="btn-quiet" onClick={() => nav.go("tx-detail")}>Track live status</button>}
      </Screen>
    );
  }

  if (step === "amount") {
    return (
      <Screen nav={nav} title="Send money" hideNav>
        <p className="sentence">
          Send <span className="sentence-amt">{value ? ngn(value) : "₦0"}</span> to{" "}
          <span className="sentence-name">Femi</span> for{" "}
          <input className="sentence-input" value={purpose} onChange={(e) => setPurpose(e.target.value)} aria-label="Purpose" />
        </p>
        <div className="chip-row">
          {[5000, 10000, 25000, 50000].map((v) => (
            <Chip key={v} active={value === v} onClick={() => setAmount(String(v))}>{ngn(v)}</Chip>
          ))}
        </div>
        <Keypad onKey={(k) => {
          if (k === "⌫") setAmount(amount.slice(0, -1));
          else if (k !== "." && amount.length < 9) setAmount((amount + k).replace(/^0+(?=\d)/, ""));
        }} />
        <PrimaryButton disabled={!value} onClick={() => setStep("review")}>
          {value ? `Review ${ngn(value)}` : "Type an amount"}
        </PrimaryButton>
      </Screen>
    );
  }

  if (step === "review") {
    return (
      <Screen nav={nav} title="Review transfer" hideNav>
        <div className="review-card pop-in">
          <div className="row-sub">You’re sending</div>
          <Amount value={value} size={48} />
          <dl>
            <div className="row-between"><dt>To</dt><dd>Femi Adebayo</dd></div>
            <div className="row-between"><dt>Bank</dt><dd>{bank} · ••••{account.slice(-4)}</dd></div>
            <div className="row-between"><dt>For</dt><dd>{purpose || "—"}</dd></div>
            <div className="row-between"><dt>Fee</dt><dd>{ngn(fee)}</dd></div>
            <div className="row-between total"><dt>Total</dt><dd>{ngn(value + fee)}</dd></div>
          </dl>
          <p className="fine-print">Fee shown before you confirm. Retries never charge twice.</p>
        </div>
        <SlideToConfirm label={`Slide to send ${ngn(value + fee)}`} onConfirm={() => setPinOpen(true)} />
        <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setStep("done"); }} />
      </Screen>
    );
  }

  return (
    <Screen nav={nav} title="Send money">
      <div className="chip-row wrap">
        {BANKS.map((b) => <Chip key={b} active={bank === b} onClick={() => setBank(b)}>{b}</Chip>)}
      </div>
      <Field label="Account number" value={account} onChange={setAccount} placeholder="10 digits" inputMode="numeric" />
      {resolved && (
        <div className="resolved pop-in">
          <span className="avatar">F</span>
          <div><div className="row-title">Femi Adebayo</div><div className="row-sub">{bank} · name verified ✓</div></div>
        </div>
      )}
      <p className="fine-print">We always show the recipient’s account name before you confirm. If it doesn’t match, don’t send.</p>
      <PrimaryButton disabled={!resolved} onClick={() => setStep("amount")}>
        {resolved ? "Continue" : "Enter a 10-digit account number"}
      </PrimaryButton>
    </Screen>
  );
}

/* ---------------- Bills ---------------- */

export function Bills({ nav }: { nav: Nav }) {
  const items = [
    ["airtime", "◎", "Airtime & data", "MTN, Airtel, Glo, 9mobile"],
    ["electricity", "⚡", "Electricity", "All discos · instant token"],
    ["cable", "▣", "Cable TV", "DSTV, GOtv, Startimes"],
    ["gift-cards", "★", "Gift cards", "Buy global brands"],
    ["sell-gift-card", "⇄", "Sell gift cards", "Live rates, fast payout"],
    ["esim", "◍", "eSIM", "Data for travel"],
  ] as const;
  return (
    <Screen nav={nav}>
      <h1 className="display-sm">Bills</h1>
      <p className="subcopy">Validated before payment. Failed orders refund automatically.</p>
      {items.map(([id, icon, name, sub]) => (
        <button key={id} className="menu-row" onClick={() => nav.go(id)}>
          <span className="tx-icon" aria-hidden>{icon}</span>
          <span className="tx-main"><span className="row-title">{name}</span><span className="row-sub">{sub}</span></span>
          <span aria-hidden>›</span>
        </button>
      ))}
    </Screen>
  );
}

export function Airtime({ nav }: { nav: Nav }) {
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState(USER.phone);
  const [plan, setPlan] = useState("10GB · ₦3,500");
  const [pinOpen, setPinOpen] = useState(false);
  const [done, setDone] = useState(false);
  if (done) return (
    <Screen nav={nav} title="Data sent">
      <Receipt nav={nav} title="Data delivered" reference="LN7-884310"
        rows={[["Network", network], ["Phone", phone], ["Plan", plan], ["Status", "Successful"]]} />
    </Screen>
  );
  return (
    <Screen nav={nav} title="Airtime & data">
      <div className="chip-row">
        {["MTN", "Airtel", "Glo", "9mobile"].map((n) => (
          <Chip key={n} active={network === n} onClick={() => setNetwork(n)}>{n}</Chip>
        ))}
      </div>
      <Field label="Phone number" value={phone} onChange={setPhone} inputMode="tel" />
      <div className="plan-grid">
        {["1GB · ₦500", "3GB · ₦1,200", "10GB · ₦3,500", "25GB · ₦8,000", "₦1,000 airtime", "₦5,000 airtime"].map((p) => (
          <button key={p} className={plan === p ? "plan active" : "plan"} onClick={() => setPlan(p)}>{p}</button>
        ))}
      </div>
      <PrimaryButton onClick={() => setPinOpen(true)}>Buy {plan}</PrimaryButton>
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setDone(true); }} />
    </Screen>
  );
}

export function Electricity({ nav }: { nav: Nav }) {
  const [disco, setDisco] = useState("Ikeja Electric");
  const [meter, setMeter] = useState("");
  const [amount, setAmount] = useState("15000");
  const [pinOpen, setPinOpen] = useState(false);
  const [done, setDone] = useState(false);
  const validated = meter.replace(/\D/g, "").length >= 10;
  if (done) return (
    <Screen nav={nav} title="Token ready">
      <div className="token-card pop-in">
        <div className="row-sub">Your electricity token</div>
        <div className="token">4829 1103 7745 2091 6638</div>
        <CopyButton text="48291103774520916638" label="Copy token" />
        <p className="fine-print">Also sent by SMS and email. Units: 68.4 kWh.</p>
      </div>
      <Receipt nav={nav} title="Payment successful" reference="LN7-884097"
        rows={[["Disco", disco], ["Meter", `••••${meter.slice(-4)}`], ["Customer", USER.fullName], ["Amount", ngn(Number(amount))]]} />
    </Screen>
  );
  return (
    <Screen nav={nav} title="Electricity">
      <div className="chip-row wrap">
        {["Ikeja Electric", "Eko Electric", "Abuja Electric", "PHED", "Kano Electric"].map((d) => (
          <Chip key={d} active={disco === d} onClick={() => setDisco(d)}>{d}</Chip>
        ))}
      </div>
      <Field label="Meter number" value={meter} onChange={setMeter} placeholder="11 digits" inputMode="numeric" />
      {validated && (
        <div className="resolved pop-in">
          <span className="avatar">A</span>
          <div><div className="row-title">{USER.fullName}</div><div className="row-sub">{disco} · prepaid · name verified ✓</div></div>
        </div>
      )}
      <Field label="Amount (₦)" value={amount} onChange={setAmount} inputMode="numeric" />
      <p className="fine-print">≈ 68.4 kWh at current tariff. Token appears here and by SMS/email.</p>
      <PrimaryButton disabled={!validated || !Number(amount)} onClick={() => setPinOpen(true)}>
        {validated ? `Pay ${ngn(Number(amount))}` : "Enter your meter number"}
      </PrimaryButton>
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setDone(true); }} />
    </Screen>
  );
}

export function Cable({ nav }: { nav: Nav }) {
  const [provider, setProvider] = useState("DSTV");
  const [card, setCard] = useState("");
  const [pkg, setPkg] = useState("Compact · ₦15,700");
  const [pinOpen, setPinOpen] = useState(false);
  const [done, setDone] = useState(false);
  const validated = card.replace(/\D/g, "").length >= 10;
  if (done) return (
    <Screen nav={nav} title="Subscription active">
      <Receipt nav={nav} title="Cable renewed" reference="LN7-884455"
        rows={[["Provider", provider], ["Package", pkg], ["Customer", USER.fullName], ["Status", "Successful"]]} />
    </Screen>
  );
  return (
    <Screen nav={nav} title="Cable TV">
      <div className="chip-row">
        {["DSTV", "GOtv", "Startimes"].map((p) => (
          <Chip key={p} active={provider === p} onClick={() => setProvider(p)}>{p}</Chip>
        ))}
      </div>
      <Field label="Smartcard / IUC number" value={card} onChange={setCard} placeholder="10 digits" inputMode="numeric" />
      {validated && (
        <div className="resolved pop-in">
          <span className="avatar">A</span>
          <div><div className="row-title">{USER.fullName}</div><div className="row-sub">{provider} · name verified ✓</div></div>
        </div>
      )}
      <div className="plan-grid">
        {["Padi · ₦3,600", "Yanga · ₦5,100", "Confam · ₦9,300", "Compact · ₦15,700", "Compact+ · ₦25,000", "Premium · ₦37,000"].map((p) => (
          <button key={p} className={pkg === p ? "plan active" : "plan"} onClick={() => setPkg(p)}>{p}</button>
        ))}
      </div>
      <PrimaryButton disabled={!validated} onClick={() => setPinOpen(true)}>
        {validated ? `Renew ${pkg}` : "Enter your smartcard number"}
      </PrimaryButton>
      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} onDone={() => { setPinOpen(false); setDone(true); }} />
    </Screen>
  );
}

/* ---------------- History / detail / categories ---------------- */

export function History({ nav }: { nav: Nav }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const list = TRANSACTIONS.filter((t) =>
    (filter === "All" || t.status === filter.toLowerCase() || t.category === filter) &&
    t.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <Screen nav={nav}>
      <h1 className="display-sm">History</h1>
      <label className="search-field">
        <span aria-hidden>⌕</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a payment" aria-label="Find a payment" />
      </label>
      <div className="chip-row wrap">
        {["All", "Successful", "Pending", "Failed", "Bills", "Transfers"].map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Chip>
        ))}
      </div>
      {list.length === 0
        ? <div className="empty-state"><Mascot size={72} /><p>Nothing matches that search.</p></div>
        : list.map((tx) => <TxRow key={tx.id} tx={tx} onClick={() => nav.go("tx-detail")} />)}
    </Screen>
  );
}

export function TxDetail({ nav }: { nav: Nav }) {
  const tx = TRANSACTIONS[2];
  return (
    <Screen nav={nav} title="Transaction">
      <div className="centre pop-in">
        <div className="row-sub">Transfer to Femi Adebayo</div>
        <Amount value={25000} size={48} />
        <div><StatusChip status="pending" /></div>
      </div>
      <h3>Live status</h3>
      <Timeline current={2} steps={["Created on Lune7", "Sent to GTBank", "Waiting for GTBank to confirm", "Delivered"]} />
      <div className="info-note">A provider timeout stays <strong>pending</strong> until verified — we never guess. If GTBank rejects it, you are auto-refunded and notified.</div>
      <dl className="detail-list">
        <div className="row-between"><dt>Amount</dt><dd>{ngn(25000)}</dd></div>
        <div className="row-between"><dt>Fee</dt><dd>{ngn(25)}</dd></div>
        <div className="row-between"><dt>Total debited</dt><dd>{signedNgn(tx.amount)}</dd></div>
        <div className="row-between"><dt>Reference</dt><dd className="mono">{tx.ref}</dd></div>
        <div className="row-between"><dt>Category</dt><dd>Transfers</dd></div>
      </dl>
      <PrimaryButton onClick={() => nav.go("notifications")}>Get notified when it lands</PrimaryButton>
      <button className="btn-quiet" onClick={() => nav.go("profile")}>Open support ticket for this transaction</button>
    </Screen>
  );
}

export function Categories({ nav }: { nav: Nav }) {
  const [fixed, setFixed] = useState(false);
  return (
    <Screen nav={nav} title="Categories">
      <p className="subcopy">Transactions are categorised automatically. Tap one to correct it — Lune7 learns.</p>
      <div className="cat-grid">
        {CATEGORIES.map((c) => (
          <div key={c.name} className="cat-card">
            <span className="cat-dot" style={{ background: c.colour }} aria-hidden />
            <strong>{c.name}</strong>
            <span className="row-sub">{c.pct}% of spending</span>
            <span className="cat-amt">{ngn(c.amount)}</span>
          </div>
        ))}
      </div>
      <h3>Recent</h3>
      <button className="tx-row" onClick={() => setFixed(!fixed)}>
        <span className="tx-icon" aria-hidden>◐</span>
        <span className="tx-main">
          <span className="row-title">Chicken Republic</span>
          <span className="row-sub">{fixed ? "Food · corrected by you ✓" : "Shopping · tap to correct"}</span>
        </span>
        <span className="tx-amt">−₦8,900</span>
      </button>
      <PrimaryButton onClick={() => nav.go("budgets")}>Set monthly budgets</PrimaryButton>
    </Screen>
  );
}

/* ---------------- Referrals / security / profile ---------------- */

export function Referrals({ nav }: { nav: Nav }) {
  return (
    <Screen nav={nav} title="Referrals">
      <div className="referral-hero pop-in">
        <Mascot variant="coin" size={72} />
        <h3>Earn ₦1,000 per friend</h3>
        <p>Paid after your friend passes KYC and makes their first transaction. Self-referral is blocked.</p>
        <div className="invite-code">LUNE-ADA7</div>
        <CopyButton text="https://lune7.app/invite/LUNE-ADA7" label="Copy invite link" />
      </div>
      <h3>Your invites</h3>
      {[
        ["Chiamaka N.", "Transacted · ₦1,000 paid ✓", 3],
        ["Tunde B.", "KYC done · waiting for first transaction", 2],
        ["Sola A.", "Signed up · KYC pending", 1],
      ].map(([name, sub, stage]) => (
        <div key={name as string} className="menu-row static">
          <span className="avatar">{(name as string)[0]}</span>
          <span className="tx-main"><span className="row-title">{name}</span><span className="row-sub">{sub}</span></span>
          <span className="stage-dots" aria-hidden>
            {[1, 2, 3].map((d) => <i key={d} className={d <= (stage as number) ? "on" : ""} />)}
          </span>
        </div>
      ))}
      <div className="info-note">Total earned: <strong>₦4,000</strong> from 4 friends.</div>
    </Screen>
  );
}

export function Security({ nav }: { nav: Nav }) {
  const [freezeOpen, setFreezeOpen] = useState(false);
  const [frozen, setFrozen] = useState(false);
  return (
    <Screen nav={nav} title="Security centre">
      <div className="info-note">New device activated 2 hours ago — reduced limit of ₦50,000 applies for 24 hours, as CBN requires for instant payments.</div>
      <Toggle label="Biometric login" sub="Face or fingerprint to open Lune7" initial />
      <Toggle label="Transaction alerts" sub="Push + SMS for every debit" initial />
      <Toggle label="Hide balance on home" sub="Tap the eye to reveal" />
      <h3>Limits</h3>
      <dl className="detail-list">
        <div className="row-between"><dt>KYC tier</dt><dd>Tier 2</dd></div>
        <div className="row-between"><dt>Daily limit</dt><dd>₦500,000</dd></div>
        <div className="row-between"><dt>Single transfer</dt><dd>₦200,000</dd></div>
      </dl>
      <h3>Devices & sessions</h3>
      <div className="menu-row static">
        <span className="tx-icon" aria-hidden>▯</span>
        <span className="tx-main"><span className="row-title">iPhone 15 · Lagos</span><span className="row-sub">This device · active now</span></span>
        <StatusChip status="successful" />
      </div>
      <div className="menu-row static">
        <span className="tx-icon" aria-hidden>▭</span>
        <span className="tx-main"><span className="row-title">Chrome · Abuja</span><span className="row-sub">Signed out 3 days ago</span></span>
      </div>
      <p className="fine-print">One active device at a time. Signing in elsewhere signs this device out.</p>
      <button className={frozen ? "btn-primary" : "btn-danger"} onClick={() => (frozen ? setFrozen(false) : setFreezeOpen(true))}>
        {frozen ? "Unfreeze my account" : "Freeze my account"}
      </button>
      <Sheet open={freezeOpen} title="Freeze your account?" onClose={() => setFreezeOpen(false)}>
        <p className="subcopy">No money can leave until you unfreeze with your PIN and biometrics. Incoming transfers still arrive.</p>
        <PrimaryButton onClick={() => { setFrozen(true); setFreezeOpen(false); }}>Yes, freeze it</PrimaryButton>
        <button className="btn-quiet" onClick={() => setFreezeOpen(false)}>Cancel</button>
      </Sheet>
    </Screen>
  );
}

export function Profile({ nav }: { nav: Nav }) {
  const rows = [
    ["security", "🛡", "Security centre", "Biometrics, limits, devices"],
    ["referrals", "★", "Referrals", "Earn ₦1,000 per friend"],
    ["rewards", "◉", "Rewards", "Cashback and points"],
    ["pockets", "◐", "Savings pockets", "Goals and auto-save"],
    ["rates", "⇄", "Live rates & alerts", "Gift card and FX rates"],
    ["notifications", "♪", "Notifications", "3 unread"],
  ] as const;
  return (
    <Screen nav={nav}>
      <div className="profile-head pop-in">
        <span className="avatar big">A</span>
        <div>
          <div className="greeting">{USER.fullName}</div>
          <div className="row-sub">{USER.phone} · Tier {USER.kycTier} verified ✓</div>
        </div>
      </div>
      {rows.map(([id, icon, name, sub]) => (
        <button key={id} className="menu-row" onClick={() => nav.go(id)}>
          <span className="tx-icon" aria-hidden>{icon}</span>
          <span className="tx-main"><span className="row-title">{name}</span><span className="row-sub">{sub}</span></span>
          <span aria-hidden>›</span>
        </button>
      ))}
      <div className="info-note">Support tickets are linked to the transaction they are about, so agents see the full trace. Balance changes need two approvers.</div>
      <button className="btn-quiet" onClick={() => nav.go("splash")}>Sign out</button>
    </Screen>
  );
}

export function Notifications({ nav }: { nav: Nav }) {
  const notes = [
    ["↩", "Auto-refund complete", "DSTV Compact failed at the provider — ₦15,700 is back in your wallet.", "Mon"],
    ["◐", "Transfer pending", "₦25,000 to Femi Adebayo is waiting on GTBank. We'll confirm the moment it lands.", "Yesterday"],
    ["★", "Cashback credited", "₦350 cashback from your electricity payment has settled.", "Yesterday"],
    ["▭", "Renewal in 3 days", "Netflix ($12.99) renews soon and your Subscriptions card is short.", "Sat"],
    ["⇄", "Rate alert hit", "Apple gift cards now sell at ₦1,420/$ — your target.", "Fri"],
  ];
  return (
    <Screen nav={nav} title="Notifications">
      {notes.map(([icon, title, body, when]) => (
        <button key={title} className="menu-row" onClick={() => nav.go("tx-detail")}>
          <span className="tx-icon" aria-hidden>{icon}</span>
          <span className="tx-main">
            <span className="row-title">{title}</span>
            <span className="row-sub wrap-text">{body}</span>
          </span>
          <span className="row-sub">{when}</span>
        </button>
      ))}
    </Screen>
  );
}

export function States({ nav }: { nav: Nav }) {
  const [tab, setTab] = useState<"Empty" | "Error" | "Refund">("Refund");
  return (
    <Screen nav={nav} title="Failure states">
      <Segmented options={["Empty", "Error", "Refund"] as const} value={tab} onChange={setTab} />
      {tab === "Empty" && (
        <div className="empty-state pop-in">
          <Mascot size={96} />
          <h3>No transactions yet</h3>
          <p>When money moves, it shows up here with a live status.</p>
          <PrimaryButton onClick={() => nav.go("add-money")}>Add money</PrimaryButton>
        </div>
      )}
      {tab === "Error" && (
        <div className="empty-state pop-in">
          <Mascot variant="seven" size={96} />
          <h3>Not enough balance</h3>
          <p>You need ₦15,700 but have ₦9,240 available. Nothing was charged.</p>
          <PrimaryButton onClick={() => nav.go("add-money")}>Add ₦6,460</PrimaryButton>
          <button className="btn-quiet" onClick={() => nav.go("home")}>Back home</button>
        </div>
      )}
      {tab === "Refund" && (
        <div className="pop-in">
          <div className="info-note">The provider confirmed the failure, so Lune7 refunded you automatically — no forms, no waiting on support.</div>
          <Receipt nav={nav} title="Auto-refund complete" reference="LN7-883502"
            rows={[["Original payment", "DSTV Compact · ₦15,700"], ["Provider status", "Failed (confirmed)"], ["Refunded to", "Main wallet"], ["Time to refund", "2 minutes"]]} />
        </div>
      )}
    </Screen>
  );
}
