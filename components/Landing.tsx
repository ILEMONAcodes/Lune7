"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "./Logo";
import { Mascot, Sticker } from "./Mascot";
import { Amount, StatusPill } from "./ui";
import { IS_MOCK, services } from "@/lib/services";

const FEATURES = [
  { icon: "☾", phase: "Phase 1 · MVP", title: "Naira wallet, always traceable", body: "Your own account number for deposits, and a live status on every single transaction — pending, successful, failed or reversed. No more “has it dropped?”" },
  { icon: "↗", phase: "Phase 1 · MVP", title: "Transfers with the name checked first", body: "We resolve the recipient's name and show the exact fee before you confirm. Slide to send, PIN to authorise, receipt with a support reference." },
  { icon: "⚡", phase: "Phase 1 · MVP", title: "Bills that refund themselves", body: "Airtime, data, electricity tokens and cable TV. Meter and smartcard names are verified first — and if a provider confirms failure, your money comes back automatically." },
  { icon: "▭", phase: "Phase 2", title: "Purpose-based dollar cards", body: "A card for subscriptions, one for ads, one for shopping — each with its own balance and monthly limit. Freeze any card and watch it frost over." },
  { icon: "↻", phase: "Phase 2", title: "Renewal reminders, 3 days early", body: "Netflix renews Friday and the card is short? We warn you in time to top up, so nothing declines and no service cuts off." },
  { icon: "▤", phase: "Phase 2–3", title: "Gift cards, bought and sold fairly", body: "Buy codes that only you can reveal, or sell at a locked rate with a clear review timeline. Duplicate codes are rejected before they cost anyone money." },
  { icon: "◉", phase: "Phase 2", title: "eSIM for when you land", body: "Check your phone supports eSIM, buy data for 100+ countries, scan one QR code. No airport SIM queue, no roaming shock." },
  { icon: "⇄", phase: "Phase 3", title: "USD wallet with honest quotes", body: "Hold dollars separately from naira. Every conversion shows rate, fee and an expiring quote — the number you confirm is the number you get." },
  { icon: "◐", phase: "Phase 3", title: "Pockets, splits and gadgets", body: "Save toward rent or school fees (no interest — we say so plainly), split dinner with friends, and order gadgets with delivery tracking." },
];

const FAQS = [
  { q: "Is Lune7 a bank?", a: "No. Lune7 is being built to work with licensed Nigerian partners — a partner bank or mobile-money operator holds wallet funds, and licensed providers power cards, bills and FX. We will name every partner before launch, and this preview moves no real money." },
  { q: "What does “money you can trace” actually mean?", a: "Every transaction carries a live status and a support reference. If a transfer is pending, we say so and keep watching it — we never guess. If a bill payment fails at the provider, the refund is automatic, not a support ticket you chase for a week." },
  { q: "What are the fees?", a: "Fees are shown before you confirm, always. Indicative preview pricing: bank transfers ₦10–₦50 depending on amount, airtime and data at face value, electricity and cable at face value, FX conversions carry a 0.4% fee inside the quote. Final pricing will be published before launch." },
  { q: "How is my account protected?", a: "OTP sign-up, a transaction PIN for every money move, BVN/NIN identity checks with tiered limits, one active device, session history you can revoke, and a 24-hour reduced limit when a new device is activated." },
  { q: "Do savings pockets earn interest?", a: "No — and we will not pretend otherwise. Pockets simply keep money aside for a goal, with auto-save rules you control and instant, penalty-free withdrawals." },
  { q: "When can I use it for real?", a: "This is the complete frontend for team and partner review, running on demo data. The backend, licences and provider contracts are the next phase; the interface you see here is the product being built." },
];

export default function Landing() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState(0);
  const [busy, setBusy] = useState(false);

  const tryDemo = async () => {
    setBusy(true);
    try { await services.auth.signInDemo(); router.push("/app"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <nav className="landing-nav" aria-label="Main">
        <Link href="/" aria-label="Lune7 home" style={{ display: "flex", alignItems: "center", gap: 8 }}><Mascot mood="wave" size={38} /><Wordmark size={26} /></Link>
        <div className="landing-links">
          <a href="#features">Features</a>
          <a href="#traceable">Traceable money</a>
          <a href="#fees">Fees</a>
          <a href="#faq">FAQ</a>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/sign-in" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link href="/sign-up" className="btn btn-sm">Create account</Link>
        </div>
      </nav>

      <header className="hero">
        <div className="blob" aria-hidden style={{ width: 300, height: 300, background: "var(--pastel-1)", top: -70, left: 0, zIndex: -1 }} />
        <div style={{ position: "relative" }}>
          <span style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
            <Sticker tone="lime" rotate={-3}>Now in team preview ☾</Sticker>
            <Sticker tone="gold" rotate={2}>Nigeria first</Sticker>
          </span>
          <h1>Money you can <span className="accent">trace.</span></h1>
          <p className="lead">
            Lune7 is one app where Nigerians hold naira and dollars, pay every bill,
            spend internationally and buy digital products — with a live status on
            every transaction and automatic refunds when providers fail.
          </p>
          <div className="hero-ctas">
            <Link href="/sign-up" className="btn">Create your account →</Link>
            {IS_MOCK && <button type="button" className="btn btn-outline" onClick={tryDemo} disabled={busy}>{busy ? "Opening…" : "Try the live demo"}</button>}
          </div>
          <p className="hero-note">Preview build with demo data — no real money moves yet. Built to launch with licensed Nigerian partners.</p>
        </div>
        <div className="hero-visual" aria-hidden>
          <div className="blob" style={{ width: "88%", height: "78%", background: "var(--pastel-2)", top: "9%", left: "6%" }} />
          <div className="blob" style={{ width: 150, height: 150, background: "var(--pastel-gold)", bottom: -24, right: -6 }} />
          <div className="hero-sticker" style={{ top: 6, left: 0, zIndex: 3 }}>Auto-refund ✓</div>
          <div className="hero-sticker" style={{ top: 64, right: 0, zIndex: 3, transform: "rotate(5deg)", background: "#fff" }}>Live status ●</div>
          <div className="hero-sticker" style={{ bottom: 118, right: -4, zIndex: 3, transform: "rotate(-4deg)", background: "var(--gold)" }}>Fees first ✓</div>
          <div style={{ position: "absolute", bottom: -16, left: -4, zIndex: 3 }}><Mascot mood="wave" size={132} /></div>
          <div className="hero-phone">
            <div className="hero-screen">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <Wordmark size={20} /><span style={{ color: "var(--muted)", fontSize: 13 }}>Adaeze ☾</span>
              </div>
              <div className="balance-card" style={{ padding: 20, borderRadius: 22 }}>
                <div className="balance-label">Naira wallet</div>
                <Amount minor={28475050} size={38} light />
                <div style={{ color: "#bfe6d2", fontSize: 13, marginTop: 6 }}>+12.5% this month</div>
              </div>
              <div className="grid grid-keep-2" style={{ marginTop: 14 }}>
                <div className="action-tile tilt-l" style={{ padding: 16 }}><span aria-hidden style={{ position: "absolute", right: -8, bottom: -26, fontSize: 76, lineHeight: 1, color: "var(--deep)", opacity: 0.1 }}>▭</span><span className="tile-icon">▭</span>Dollar cards<small>3 purpose cards</small></div>
                <div className="action-tile tilt-r" style={{ padding: 16 }}><span aria-hidden style={{ position: "absolute", right: -8, bottom: -26, fontSize: 76, lineHeight: 1, color: "var(--deep)", opacity: 0.1 }}>⚡</span><span className="tile-icon">⚡</span>Pay bills<small>Token in seconds</small></div>
              </div>
              <div style={{ marginTop: 16 }}>
                {[
                  { t: "Ikeja Electric", d: "Token delivered", a: "−₦15,000.00", s: "successful" },
                  { t: "Transfer to Femi", d: "With receiving bank", a: "−₦25,000.00", s: "pending" },
                  { t: "Auto-refund — DStv", d: "Provider confirmed failure", a: "+₦15,700.00", s: "reversed" },
                ].map((r) => (
                  <div key={r.t} className="tx-row" style={{ cursor: "default" }}>
                    <span className="tx-main"><span className="tx-title">{r.t}</span><span className="tx-detail">{r.d}</span></span>
                    <span className="tx-side"><span className="tx-amount">{r.a}</span><StatusPill status={r.s} /></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="section-wash">
      <section className="section" id="features">
        <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <Mascot mood="wave" size={92} />
          <h2>Everything your money does, in one calm place</h2>
        </div>
        <p className="section-sub">Built in phases from a single product plan — the wallet and bills first, then cards and travel, then dollars, pockets and the shop.</p>
        <div className="grid grid-3">
          {FEATURES.map((f, i) => (
            <article key={f.title} className={`feature-card${i % 3 === 1 ? " tilt-r" : i % 3 === 0 ? " tilt-l" : ""}`}>
              <span className="phase-tag">{f.phase}</span>
              <div className="tile-icon" aria-hidden>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </section>
      </div>

      <section className="section-deep" id="traceable">
        <div className="section">
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <Mascot mood="calm" size={100} />
            <div>
              <span style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                <Sticker tone="lime" rotate={-3}>No guessing ●</Sticker>
                <Sticker tone="gold" rotate={2}>One reference, always</Sticker>
              </span>
              <h2>Pending means pending. Failed means refunded.</h2>
            </div>
          </div>
          <p className="section-sub">Most money apps go quiet exactly when you need them. Lune7 is designed around the opposite promise.</p>
          <div className="grid grid-3">
            {[
              { t: "Live status, always", b: "Request received → with provider → confirmed. You watch the same timeline our support team sees, with one reference for every transaction." },
              { t: "Automatic refunds", b: "When a provider confirms a bill payment failed, the money returns to your wallet on its own — with a notification, not a form to fill." },
              { t: "Fees before confirm", b: "Recipient name, fee, rate and total are pinned on the review screen. The amount you approve is the amount that moves." },
            ].map((c, i) => (
              <article key={c.t} className={`feature-card${i === 1 ? " tilt-r" : " tilt-l"}`} style={{ background: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.35)", color: "#fff", boxShadow: "0 5px 0 rgba(0,0,0,0.45)" }}>
                <h3>{c.t}</h3>
                <p style={{ color: "#bfe6d2" }}>{c.b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="fees">
        <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <Mascot mood="coin" size={92} />
          <div>
            <span style={{ display: "inline-block", marginBottom: 12 }}><Sticker tone="gold" rotate={-2}>No hidden spread ✓</Sticker></span>
            <h2>Honest fees, shown before you confirm</h2>
          </div>
        </div>
        <p className="section-sub">Indicative preview pricing — final rates publish before launch. No hidden spread, no surprise charges after the fact.</p>
        <div className="card tilt-l" style={{ maxWidth: 760, border: "2px solid var(--outline)", boxShadow: "0 6px 0 rgba(6,63,46,.9)" }}>
          {[
            ["Bank transfer up to ₦5,000", "₦10"],
            ["Bank transfer ₦5,001 – ₦50,000", "₦25"],
            ["Bank transfer above ₦50,000", "₦50"],
            ["Airtime & data", "Face value"],
            ["Electricity & cable TV", "Face value"],
            ["NGN ⇄ USD conversion", "0.4% inside the quote"],
            ["Savings pockets", "Free · no interest, plainly"],
            ["Failed bill payment", "Automatic full refund"],
          ].map(([k, v]) => <div key={k} className="kv"><span>{k}</span><span>{v}</span></div>)}
        </div>
      </section>

      <div className="section-wash">
      <section className="section" id="faq">
        <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <Mascot mood="sleep" size={88} />
          <h2>Questions, answered plainly</h2>
        </div>
        <p className="section-sub">Including the ones most fintechs dodge.</p>
        <div style={{ maxWidth: 860 }}>
          {FAQS.map((f, i) => (
            <div key={f.q} className="faq-item">
              <button type="button" className="faq-q" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                {f.q}<span aria-hidden>{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && <p className="faq-a">{f.a}</p>}
            </div>
          ))}
        </div>
        <div className="card card-mint" style={{ marginTop: 44, textAlign: "center", padding: 44, border: "2px solid var(--outline)", boxShadow: "0 7px 0 rgba(6,63,46,.9)", position: "relative", overflow: "hidden" }}>
          <span style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
            <Sticker tone="gold" rotate={-5}>Demo data only</Sticker>
            <Sticker tone="lime" rotate={4}>No real money yet</Sticker>
          </span>
          <Mascot mood="celebrate" size={104} />
          <h2 style={{ margin: "14px auto 10px" }}>See your money clearly.</h2>
          <p style={{ color: "var(--muted)", maxWidth: 480, margin: "0 auto 24px", lineHeight: 1.6 }}>
            Create an account in minutes, or step straight into the demo wallet and move demo money around.
          </p>
          <div className="hero-ctas" style={{ justifyContent: "center" }}>
            <Link href="/sign-up" className="btn">Create your account →</Link>
            {IS_MOCK && <button type="button" className="btn btn-outline" onClick={tryDemo} disabled={busy}>Try the live demo</button>}
          </div>
        </div>
      </section>
      </div>

      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <Mascot mood="wave" size={76} />
              <Wordmark size={28} reversed />
              <Sticker tone="lime" rotate={-3}>Preview build ☾</Sticker>
            </div>
            <p style={{ marginTop: 16, lineHeight: 1.65, maxWidth: 340 }}>
              Money you can trace. Lune7 is in development for Nigeria and will launch
              with licensed partners. This preview uses demo data only.
            </p>
          </div>
          <div><h4>Product</h4><ul>
            <li><a href="#features">Features</a></li><li><a href="#fees">Fees</a></li>
            <li><Link href="/brand">Brand</Link></li><li><Link href="/sign-up">Create account</Link></li>
          </ul></div>
          <div><h4>Company</h4><ul>
            <li><a href="#traceable">Traceable money</a></li><li><a href="#faq">FAQ</a></li>
            <li><Link href="/sign-in">Sign in</Link></li>
          </ul></div>
          <div><h4>Trust</h4><ul>
            <li>Licensed partners at launch</li><li>BVN/NIN verified accounts</li>
            <li>Automatic refunds</li><li>Support reference on every transaction</li>
          </ul></div>
        </div>
        <p style={{ maxWidth: 1280, margin: "36px auto 0", fontSize: 13, opacity: 0.75 }}>
          © {new Date().getFullYear()} Lune7. Preview build — fees, rates and balances shown are illustrative.
        </p>
      </footer>
    </div>
  );
}
