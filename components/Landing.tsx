"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Wordmark } from "./Logo";
import { IPhoneMockup, LuneFigure, MarkerArrow, MarkerCircle, Starburst } from "./LandingArt";
import { IS_MOCK, services } from "@/lib/services";

const FEATURES = [
  {
    icon: "☾",
    tag: "Wallet + transfers",
    title: "Your money, with a name tag.",
    body: "Hold naira in your own account number. Before you send, Lune7 checks the recipient’s name and pins the fee where you can see it.",
    foot: "Name checked first ✓",
    tone: "lime",
  },
  {
    icon: "⚡",
    tag: "Bills",
    title: "Tokens without the prayer.",
    body: "Airtime, data, electricity and cable TV. We verify the meter or smartcard first — and failed provider payments refund themselves.",
    foot: "Auto-refund ✓",
    tone: "cream",
  },
  {
    icon: "▭",
    tag: "Dollar cards",
    title: "One card. One job.",
    body: "Subscriptions on one card, ads on another, shopping on a third. Separate balances, separate limits, freeze any card and watch it frost.",
    foot: "Freeze in one tap ❄",
    tone: "mint",
  },
  {
    icon: "▤",
    tag: "Gift cards",
    title: "Buy it. Sell it. Trace it.",
    body: "Codes only you can reveal when you buy. A locked rate and a clear review timeline when you sell. Duplicates get stopped early.",
    foot: "Rate locked 🔒",
    tone: "gold",
  },
  {
    icon: "◉",
    tag: "eSIM",
    title: "Land. Scan. Browse.",
    body: "Check compatibility before you pay, buy data for your trip, then scan one QR code. No airport SIM queue. No roaming ambush.",
    foot: "Compatibility first ✓",
    tone: "lime",
  },
  {
    icon: "⇄",
    tag: "USD + rates",
    title: "Dollars, without the fog.",
    body: "Keep USD separate from naira. Every quote shows the rate, the fee and the countdown — the number you confirm is the number you get.",
    foot: "45-second quote lock",
    tone: "cream",
  },
];

const TIMELINE = [
  { phase: "01", moon: "◐", title: "Create your account", body: "Phone, email and a one-time code. No branch. No photocopy of your life story." },
  { phase: "02", moon: "◑", title: "Verify once", body: "Set your transaction PIN, confirm BVN/NIN and unlock higher limits as your KYC tier rises." },
  { phase: "03", moon: "●", title: "Fund your wallet", body: "Use your dedicated account number. Your balance updates with a status you can follow." },
  { phase: "04", moon: "◒", title: "Send, pay, spend", body: "Names checked. Fees first. Slide to confirm. Every move gets a receipt and support reference." },
  { phase: "05", moon: "☾", title: "Watch it land", body: "Pending stays pending until the provider confirms. Failure triggers an automatic refund — not a support marathon." },
];

const FEES = [
  ["Bank transfer up to ₦5,000", "₦10"],
  ["Bank transfer ₦5,001–₦50,000", "₦25"],
  ["Bank transfer above ₦50,000", "₦50"],
  ["Airtime, data, electricity & cable", "Face value"],
  ["NGN ⇄ USD conversion", "0.4% in the quote"],
  ["Savings pockets", "Free · no interest"],
  ["Failed bill payment", "Full auto-refund"],
];

const FAQS = [
  {
    q: "Is Lune7 a bank?",
    a: "No. Lune7 is being built to launch with licensed Nigerian partners — a partner bank or mobile-money operator will hold wallet funds, with licensed providers for cards, bills and FX. We’ll name every partner before launch. This preview uses demo data and moves no real money.",
  },
  {
    q: "What does “money you can trace” mean?",
    a: "Every transaction has a live status and one support reference. Pending means we’re still watching it. Successful means confirmed. Failed bill payments refund automatically. We don’t guess and call it banking.",
  },
  {
    q: "Are these the final fees?",
    a: "They’re indicative preview prices. The promise that won’t change is the order of events: recipient, fee, rate and total appear before you confirm — never after your money has moved.",
  },
  {
    q: "How is the account protected?",
    a: "OTP sign-up, a transaction PIN for money moves, BVN/NIN checks with tiered limits, one active device, revocable sessions and a 24-hour reduced limit on a newly activated device.",
  },
];

const MANIFESTO = "No vanishing transfers. No “network is down” shrug. No fee hiding inside the fine print. Just your money, moving where you sent it — with Lune watching every step.";

export default function Landing() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLElement>(null);
  const tagRowRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [busy, setBusy] = useState(false);

  const tryDemo = async () => {
    setBusy(true);
    try {
      await services.auth.signInDemo();
      router.push("/app");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealItems = Array.from(root.querySelectorAll<HTMLElement>(".lp-reveal"));
    let observer: IntersectionObserver | undefined;
    if (reduced || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-in"));
    } else {
      observer = new IntersectionObserver(
        (entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer?.unobserve(entry.target);
          }
        }),
        { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
      );
      revealItems.forEach((item) => observer?.observe(item));
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const hero = heroRef.current;
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const travel = Math.max(1, hero.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / travel));
        hero.style.setProperty("--lp-hero", progress.toFixed(4));
      }
      const timeline = timelineRef.current;
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.82 - rect.top) / Math.max(1, rect.height * 0.78)));
        timeline.style.setProperty("--lp-rod", progress.toFixed(4));
      }
    };
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollTags = (direction: 1 | -1) => {
    tagRowRef.current?.scrollBy({ left: direction * Math.min(420, window.innerWidth * 0.82), behavior: "smooth" });
  };

  return (
    <div className="lp" ref={rootRef}>
      <header className="lp-header">
        <Link href="/" className="lp-brand" aria-label="Lune7 home">
          <Wordmark size={27} reversed />
        </Link>
        <nav className="lp-nav" aria-label="Landing">
          <a href="#features">Products</a>
          <a href="#trust">Trust</a>
          <a href="#how">How it works</a>
          <a href="#fees">Fees</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="lp-header-actions">
          <Link href="/sign-in" className="lp-signin">Sign in</Link>
          {IS_MOCK ? (
            <button type="button" className="lp-btn lp-btn-lime lp-btn-small" onClick={tryDemo} disabled={busy}>
              {busy ? "Opening…" : "Try the live demo"}
            </button>
          ) : (
            <Link href="/sign-up" className="lp-btn lp-btn-lime lp-btn-small">Create account</Link>
          )}
        </div>
      </header>

      <main>
        <section className="lp-hero-track" ref={heroRef} aria-labelledby="lp-hero-title">
          <div className="lp-hero-sticky">
            <div className="lp-confetti" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <span className="lp-hero-tag lp-tag-lime">Team preview · Nigeria first ☾</span>
            <h1 id="lp-hero-title" className="lp-hero-title">
              <span>MONEY YOU</span>
              <span>CAN <em>TRACE.</em></span>
            </h1>

            <div className="lp-hero-character" aria-hidden="true">
              <LuneFigure pose="working" />
            </div>
            <div className="lp-hero-phone-wrap">
              <IPhoneMockup screen="dashboard" className="lp-hero-phone" label="iPhone showing part of the Lune7 dashboard with greeting, naira balance, shortcut tiles and wallet activity" />
              <span className="lp-float-sticker lp-float-live">Live status ●</span>
              <span className="lp-float-sticker lp-float-refund">Auto-refund ✓</span>
              <Starburst className="lp-hero-burst">fees first!</Starburst>
            </div>

            <div className="lp-hero-reveal">
              <p>
                Hold naira and dollars, pay every bill, spend internationally and buy digital
                products — while Lune follows every transaction until it lands.
              </p>
              <div className="lp-cta-row">
                <Link href="/sign-up" className="lp-btn lp-btn-lime">Create your account <span aria-hidden="true">→</span></Link>
                {IS_MOCK && (
                  <button type="button" className="lp-btn lp-btn-cream" onClick={tryDemo} disabled={busy}>
                    {busy ? "Opening demo…" : "Try the live demo"}
                  </button>
                )}
              </div>
              <small>Preview build with demo data — no real money moves yet.</small>
            </div>
            <div className="lp-hero-poster-foot" aria-hidden="true">
              <span>Naira + USD wallet</span>
              <span>Bills</span>
              <span>Dollar cards</span>
              <span>Gift cards + eSIM</span>
            </div>
            <a className="lp-scroll-cue" href="#why" aria-label="Scroll to why Lune7">Scroll <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <section className="lp-why" id="why" aria-labelledby="lp-why-title">
          <svg className="lp-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 78C180 18 330 112 540 72c190-36 300-72 500-38 170 29 270 72 400 34v52H0Z" fill="#fff6e9" />
          </svg>
          <div className="lp-wrap">
            <span className="lp-sticker-tag lp-tag-amber lp-reveal">Why Lune7 exists</span>
            <h2 id="lp-why-title" className="lp-why-title lp-reveal">
              <span>YOUR MONEY</span>
              <span>
                SHOULD
                <span className="lp-head-gap" aria-hidden="true">
                  <MarkerCircle className="lp-head-marker" />
                  <LuneFigure pose="sprawl" />
                </span>
                NEVER
              </span>
              <span>GO <em>QUIET.</em></span>
            </h2>
            <p className="lp-manifesto lp-reveal" aria-label={MANIFESTO}>
              {MANIFESTO.split(" ").map((word, index) => (
                <span key={`${word}-${index}`} style={{ "--d": `${index * 28}ms` } as CSSProperties} aria-hidden="true">{word} </span>
              ))}
            </p>
            <div className="lp-manifesto-points">
              {[
                ["01", "See it move", "Received → with provider → confirmed. One timeline, one reference."],
                ["02", "Know the price", "Recipient, fee, rate and total are pinned before your PIN."],
                ["03", "Get it back", "Provider confirms failure? The refund starts itself."],
              ].map(([number, title, body]) => (
                <article key={number} className="lp-point lp-reveal">
                  <span aria-hidden="true">✦</span>
                  <small>{number}</small>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-features" id="features" aria-labelledby="lp-features-title">
          <div className="lp-wrap lp-section-head lp-reveal">
            <span className="lp-sticker-tag lp-tag-lime">Products</span>
            <h2 id="lp-features-title">EVERYTHING MONEY DOES.<br /><em>ONE LUNE.</em></h2>
            <p>Wallet first. Bills next. Then cards, travel, dollars and the shop — all speaking the same live-status language.</p>
          </div>
          <div className="lp-tag-shell">
            <div className="lp-tag-controls" aria-label="Feature card controls">
              <button type="button" onClick={() => scrollTags(-1)} aria-label="Scroll feature cards left">←</button>
              <button type="button" onClick={() => scrollTags(1)} aria-label="Scroll feature cards right">→</button>
            </div>
            <div className="lp-tag-row" ref={tagRowRef} tabIndex={0} aria-label="Lune7 products, horizontally scrollable">
              {FEATURES.map((feature, index) => (
                <article key={feature.title} className={`lp-tag-card lp-tag-${feature.tone}`} style={{ "--tilt": `${index % 2 ? 2.6 : -2.8}deg` } as CSSProperties}>
                  <span className="lp-tag-ring" aria-hidden="true" />
                  <span className="lp-tag-label">{feature.tag}</span>
                  <div className="lp-tag-icon" aria-hidden="true">{feature.icon}</div>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                  <strong>{feature.foot}</strong>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-showcase" aria-labelledby="lp-showcase-title">
          <div className="lp-showcase-character" aria-hidden="true"><LuneFigure pose="rates" /></div>
          <div className="lp-wrap">
            <div className="lp-showcase-copy lp-reveal">
              <span className="lp-sticker-tag lp-tag-amber">Inside the app</span>
              <h2 id="lp-showcase-title">NOT A MOCKUP OF AN IDEA.<br /><em>THE PRODUCT ITSELF.</em></h2>
              <p>Sentence-builder sends. Purpose cards that frost when frozen. Fees before PIN. This is the frontend your team can tap through today.</p>
              {IS_MOCK && <button type="button" className="lp-btn lp-btn-deep" onClick={tryDemo} disabled={busy}>Open the demo wallet →</button>}
            </div>
            <div className="lp-showcase-phones">
              <div className="lp-showcase-phone lp-showcase-send lp-reveal">
                <IPhoneMockup screen="send" label="iPhone showing part of the Lune7 sentence-builder send screen with recipient verification and fee breakdown" />
                <span className="lp-float-sticker">sent ✓</span>
              </div>
              <div className="lp-showcase-phone lp-showcase-cards lp-reveal">
                <IPhoneMockup screen="cards" label="iPhone showing part of the Lune7 dollar cards screen with a subscriptions purpose card and freeze control" />
                <span className="lp-float-sticker lp-float-gold">rate locked</span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-trust" id="trust" aria-labelledby="lp-trust-title">
          <div className="lp-trust-character" aria-hidden="true"><LuneFigure pose="presenting" /></div>
          <div className="lp-wrap">
            <div className="lp-section-head lp-section-head-light lp-reveal">
              <span className="lp-sticker-tag lp-tag-lime">Trust, made visible</span>
              <h2 id="lp-trust-title">PENDING MEANS PENDING.<br /><em>FAILED MEANS REFUNDED.</em></h2>
            </div>
            <div className="lp-glass-grid">
              <article className="lp-glass-card lp-reveal">
                <span className="lp-glass-number">01</span>
                <h3>Live status, always</h3>
                <p>You watch the same timeline support sees. No silent spinner pretending to be an answer.</p>
                <ol className="lp-status-line" aria-label="Transaction status timeline">
                  <li className="done"><i />Received</li>
                  <li className="done"><i />With provider</li>
                  <li><i />Confirmed</li>
                </ol>
                <code>REF L7-8K42-TRACE</code>
              </article>
              <article className="lp-glass-card lp-glass-card-raised lp-reveal">
                <span className="lp-glass-number">02</span>
                <h3>Refunds that start themselves</h3>
                <p>When a provider confirms failure, money returns to your wallet with a notification — not a form, not a queue, not a week of chasing.</p>
                <div className="lp-refund-receipt"><span>Auto-refund — DStv</span><strong>+₦15,700.00</strong><small>Reversed · reference attached</small></div>
              </article>
              <article className="lp-glass-card lp-reveal">
                <span className="lp-glass-number">03</span>
                <h3>Security you can operate</h3>
                <p>PIN for every money move, BVN/NIN tiers, one active device, revocable sessions and a reduced limit on new devices.</p>
                <div className="lp-security-rows">
                  <span>Transaction PIN <b>On</b></span>
                  <span>Active device <b>1</b></span>
                  <span>New-device limit <b>24h</b></span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="lp-how" id="how" ref={timelineRef} aria-labelledby="lp-how-title">
          <div className="lp-wrap">
            <div className="lp-section-head lp-reveal">
              <span className="lp-sticker-tag lp-tag-amber">How it works</span>
              <h2 id="lp-how-title">FIVE PHASES.<br /><em>THEN IT MOVES.</em></h2>
              <p>From sign-up to a receipt you can trace, without the usual fintech fog.</p>
            </div>
            <div className="lp-timeline">
              <div className="lp-rod" aria-hidden="true"><i /></div>
              {TIMELINE.map((step, index) => (
                <article key={step.phase} className={`lp-time-card ${index % 2 ? "lp-time-right" : "lp-time-left"} lp-reveal`}>
                  <span className="lp-moon-node" aria-hidden="true">{step.moon}</span>
                  <small>Phase {step.phase}</small>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-numbers" aria-label="Lune7 product numbers">
          <div className="lp-number-track" aria-hidden="true">
            <span>FEES FROM ₦10 ✦ 45-SECOND QUOTE LOCK ✦ 3-DAY RENEWAL WARNING ✦ LIVE STATUS 24/7 ✦ AUTO-REFUNDS ✦</span>
            <span>FEES FROM ₦10 ✦ 45-SECOND QUOTE LOCK ✦ 3-DAY RENEWAL WARNING ✦ LIVE STATUS 24/7 ✦ AUTO-REFUNDS ✦</span>
          </div>
          <div className="lp-wrap lp-number-grid">
            {[
              ["₦10", "transfers start here"],
              ["45s", "to lock an FX quote"],
              ["3 days", "renewal warning"],
              ["24/7", "live status watching"],
            ].map(([value, label]) => (
              <div key={label} className="lp-number lp-reveal"><strong>{value}</strong><span>{label}</span></div>
            ))}
          </div>
          <p className="lp-number-note">Honest product numbers from the preview build — not invented user counts.</p>
        </section>

        <section className="lp-fees" id="fees" aria-labelledby="lp-fees-title">
          <div className="lp-wrap lp-fees-grid">
            <div className="lp-reveal">
              <span className="lp-sticker-tag lp-tag-lime">Fees</span>
              <h2 id="lp-fees-title">THE PRICE IS PART OF THE PRODUCT.</h2>
              <p>Indicative preview pricing. Final rates publish before launch. What won’t change: you see the full cost before your PIN, every time.</p>
              <MarkerArrow className="lp-fee-arrow" />
            </div>
            <div className="lp-fee-board lp-reveal">
              <span className="lp-fee-board-tag">Shown before confirm ✓</span>
              {FEES.map(([label, value]) => (
                <div key={label} className="lp-fee-row"><span>{label}</span><strong>{value}</strong></div>
              ))}
              <p>Savings pockets earn no interest. We’d rather say that plainly than decorate it.</p>
            </div>
          </div>
        </section>

        <section className="lp-faq" id="faq" aria-labelledby="lp-faq-title">
          <div className="lp-wrap">
            <div className="lp-section-head lp-reveal">
              <span className="lp-sticker-tag lp-tag-amber">Questions</span>
              <h2 id="lp-faq-title">ASKED PLAINLY.<br /><em>ANSWERED PLAINLY.</em></h2>
            </div>
            <div className="lp-faq-list">
              {FAQS.map((faq, index) => (
                <article key={faq.q} className={`lp-faq-item ${openFaq === index ? "open" : ""}`}>
                  <button type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                    <span>{faq.q}</span><i aria-hidden="true">{openFaq === index ? "−" : "+"}</i>
                  </button>
                  {openFaq === index && <p>{faq.a}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="lp-final-frame" aria-hidden="true" />
          <div className="lp-final-character" aria-hidden="true"><LuneFigure pose="reach" /></div>
          <div className="lp-wrap lp-final-grid">
            <div className="lp-final-copy lp-reveal">
              <span className="lp-sticker-tag lp-tag-lime">Your move</span>
              <h2 id="lp-final-title">COME SEE YOUR<br /><em>MONEY CLEARLY.</em></h2>
              <p>Create an account, or step straight into the demo wallet and move demo money around. Lune will keep watch.</p>
              <div className="lp-cta-row">
                <Link href="/sign-up" className="lp-btn lp-btn-lime">Create your account →</Link>
                {IS_MOCK && <button type="button" className="lp-btn lp-btn-cream" onClick={tryDemo} disabled={busy}>Try the live demo</button>}
              </div>
              <small>Demo data only · Licensed partners at launch · No real money yet</small>
            </div>
            <div className="lp-final-phone lp-reveal">
              <IPhoneMockup screen="dashboard" label="iPhone showing part of the Lune7 dashboard beside Lune reaching toward the viewer" />
              <Starburst className="lp-final-burst">trace it!</Starburst>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-footer-peek" aria-hidden="true"><LuneFigure pose="peek" /></div>
        <div className="lp-wrap">
          <div className="lp-footer-top">
            <div>
              <Wordmark size={34} reversed />
              <p>Money you can trace. Built for Nigeria, launching with licensed partners. This preview uses demo data only.</p>
              <div className="lp-trust-badges" aria-label="Trust commitments">
                <span>Licensed partners at launch</span>
                <span>BVN/NIN verified</span>
                <span>Automatic refunds</span>
                <span>Reference on every transaction</span>
              </div>
            </div>
            <nav aria-label="Product">
              <h3>Product</h3>
              <a href="#features">Products</a>
              <a href="#trust">Traceable money</a>
              <a href="#how">How it works</a>
              <a href="#fees">Fees</a>
            </nav>
            <nav aria-label="Company">
              <h3>Lune7</h3>
              <Link href="/brand">Brand</Link>
              <a href="#faq">FAQ</a>
              <Link href="/sign-in">Sign in</Link>
              <Link href="/sign-up">Create account</Link>
            </nav>
            <div className="lp-footer-cta">
              <h3>Start with the demo.</h3>
              <p>Tap through the complete frontend before the backend arrives.</p>
              {IS_MOCK ? (
                <button type="button" className="lp-btn lp-btn-lime" onClick={tryDemo} disabled={busy}>Try the live demo</button>
              ) : (
                <Link href="/sign-up" className="lp-btn lp-btn-lime">Create account</Link>
              )}
            </div>
          </div>
          <div className="lp-footer-mega" aria-hidden="true">Lune7</div>
          <div className="lp-footer-bottom">
            <span>© {new Date().getFullYear()} Lune7</span>
            <span>Preview build — fees, rates and balances are illustrative.</span>
            <span>Made under a Nigerian moon ☾</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
