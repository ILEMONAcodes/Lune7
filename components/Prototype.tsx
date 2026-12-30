"use client";

import { useCallback, useMemo, useState, type ComponentType } from "react";
import type { Nav, ScreenId } from "@/lib/types";
import { SCREEN_COUNT, SCREEN_INDEX } from "@/lib/data";
import { AppIcon, Mark, Wordmark } from "./Logo";
import * as P1 from "./screens-phase1";
import * as P2 from "./screens-phase2";
import * as P3 from "./screens-phase3";

const SCREENS: Record<ScreenId, ComponentType<{ nav: Nav }>> = {
  splash: P1.Splash, onboarding: P1.Onboarding, signup: P1.Signup, otp: P1.Otp,
  pin: P1.SetPin, kyc: P1.Kyc, home: P1.Home, "add-money": P1.AddMoney,
  send: P1.Send, bills: P1.Bills, airtime: P1.Airtime, electricity: P1.Electricity,
  cable: P1.Cable, history: P1.History, "tx-detail": P1.TxDetail,
  categories: P1.Categories, referrals: P1.Referrals, security: P1.Security,
  profile: P1.Profile, notifications: P1.Notifications, states: P1.States,
  cards: P2.Cards, "create-card": P2.CreateCard, "card-detail": P2.CardDetail,
  "card-settings": P2.CardSettings, subscriptions: P2.Subscriptions,
  "gift-cards": P2.GiftCards, "gift-buy": P2.GiftBuy, "my-gift-cards": P2.MyGiftCards,
  esim: P2.Esim, "esim-detail": P2.EsimDetail, rewards: P2.Rewards,
  analytics: P2.Analytics, budgets: P2.Budgets,
  wallets: P3.Wallets, "usd-wallet": P3.UsdWallet, convert: P3.Convert,
  "sell-gift-card": P3.SellGiftCard, "trade-status": P3.TradeStatus, rates: P3.Rates,
  pockets: P3.Pockets, "create-pocket": P3.CreatePocket, "pocket-detail": P3.PocketDetail,
  split: P3.Split, "group-detail": P3.GroupDetail, shop: P3.Shop,
  product: P3.Product, "order-tracking": P3.OrderTracking,
};

const PALETTE = [
  ["Deep Lune", "#063F2E", "Hero card, logo, selected pills"],
  ["Primary", "#0B6B45", "CTAs and links (AA on white)"],
  ["Vivid", "#00A86B", "Accents, charts, icons"],
  ["Lime", "#B7F04A", "Sticker fills only — never text on white"],
  ["Mint", "#E7F6EE", "Tile fills and washes"],
  ["Ink", "#07150F", "Primary text"],
] as const;

export default function Prototype() {
  const [stack, setStack] = useState<ScreenId[]>(["splash"]);
  const current = stack[stack.length - 1];

  const nav: Nav = useMemo(() => ({
    current,
    go: (id) => setStack((s) => (s[s.length - 1] === id ? s : [...s, id])),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
  }), [current]);

  const jump = useCallback((id: ScreenId) => setStack([id]), []);
  const ScreenComponent = SCREENS[current];
  const meta = SCREEN_INDEX.flatMap((g) => g.screens.map((s) => ({ ...s, phase: g.phase })))
    .find((s) => s.id === current);

  return (
    <div className="page">
      <header className="page-head">
        <Wordmark size={30} />
        <div className="page-head-meta">
          <span className="proto-badge">Interactive prototype</span>
          <span>Sample data · no real money · {SCREEN_COUNT} screens, Phases 1–3</span>
        </div>
      </header>

      <main className="layout">
        <aside className="index-panel" aria-label="Screen index">
          <h2>Screen index</h2>
          <p>Every screen from the PRD, labelled by phase and feature. Tap to jump; the phone also navigates like the real app.</p>
          {SCREEN_INDEX.map((group) => (
            <section key={group.phase}>
              <h3>{group.phase}</h3>
              <p className="index-blurb">{group.blurb}</p>
              <ul>
                {group.screens.map((s) => (
                  <li key={s.id}>
                    <button className={current === s.id ? "index-item active" : "index-item"}
                      onClick={() => jump(s.id)} aria-current={current === s.id}>
                      <span>{s.name}</span>
                      <small>{s.feature}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>

        <section className="phone-wrap" aria-label="Lune7 phone prototype">
          <div className="phone">
            <div className="phone-notch" aria-hidden />
            <div className="phone-status" aria-hidden>
              <span>9:41</span>
              <span className="phone-status-icons">5G ▂▄▆ 🔋</span>
            </div>
            <div className="phone-screen" key={current}>
              <ScreenComponent nav={nav} />
            </div>
          </div>
          <p className="phone-caption">
            {meta ? `${meta.name} · ${meta.feature} · ${meta.phase}` : ""}
          </p>
        </section>

        <aside className="notes-panel" aria-label="Design notes">
          <h2>Design notes</h2>

          <section>
            <h3>Logo</h3>
            <div className="logo-strip">
              <Wordmark size={26} />
              <span className="logo-strip-dark"><Wordmark size={22} reversed /></span>
              <AppIcon size={56} />
            </div>
            <p>The numeral <strong>7 is the mark</strong>: its top bar is a crescent moon (Lune), split two-tone with a sweeping tail. Wordmark is title case <strong>Lune7</strong> — never all caps.</p>
            <div className="mark-sizes" aria-hidden>
              <Mark size={40} /><Mark size={24} /><Mark size={16} />
            </div>
          </section>

          <section>
            <h3>Palette — green on white</h3>
            <ul className="palette">
              {PALETTE.map(([name, hex, use]) => (
                <li key={hex}>
                  <span className="swatch-chip" style={{ background: hex }} aria-hidden />
                  <span><strong>{name}</strong> <code>{hex}</code><small>{use}</small></span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>Type &amp; money</h3>
            <p>Chunky tight display type for headlines and amounts; amounts oversized with smaller grey kobo/cents; tabular numerals so figures never jitter. Sentence case everywhere, no eyebrow headings.</p>
          </section>

          <section>
            <h3>Motion</h3>
            <p>Springy overshoot easing (250–500ms), staggered entrances, bottom sheets that keep context, state shown on the object (freeze frosts the card), sentence-builder flows, slide-to-confirm with a coin thumb. Honours <code>prefers-reduced-motion</code>.</p>
          </section>

          <section>
            <h3>Money rules on every screen</h3>
            <ul className="rules">
              <li>Fees and rates shown <strong>before</strong> confirm</li>
              <li>Recipient / meter / smartcard name verified before payment</li>
              <li>States: pending · successful · failed · reversed — timeouts stay pending</li>
              <li>Every transaction: receipt + support reference</li>
              <li>Failed bill orders auto-refund after provider confirms failure</li>
            </ul>
          </section>

          <section>
            <h3>What this is</h3>
            <p>Frontend-only preview for the Lune7 team. The production plan (React Native app, FastAPI + PostgreSQL ledger, licensed partners) is in <code>docs/ARCHITECTURE.md</code> in the repo. No partner or licence is signed yet — all figures are sample data.</p>
          </section>
        </aside>
      </main>

      <footer className="page-foot">
        Lune7 prototype · built for team review · will become a React Native app
      </footer>
    </div>
  );
}
