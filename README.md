# Lune7 — frontend prototype

**Lune7** is one app where Nigerians hold money, pay bills, spend internationally
and buy digital products — competing on money that is always traceable (live
status for every transaction, automatic refunds), purpose-based dollar cards, and
business controls.

This repository is the **frontend-only interactive prototype** for team review:
all Phase 1–3 screens from the PRD as real, clickable code. It will become a
React Native mobile app; for now it is a web app the team can open from a link.

> ⚠️ **Prototype status:** sample data only. No real money, no backend, no
> partner or licence is signed yet. Fees, rates and balances shown are
> illustrative. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full
> system design and regulatory gates.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`,
`npm run typecheck`. Requires Node ≥ 20. No environment variables needed.

## Deploy a preview on Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project → Import** the repository.
3. Framework preset: **Next.js** (auto-detected). Root directory: repo root.
4. No environment variables. Click **Deploy**.
5. Share the preview URL with the team — it works on desktop and phone browsers.

## What's inside

A phone frame centred on a pale mint page, a screen index beside it labelled by
PRD phase/feature, and a design-notes panel (palette, logo, type, motion and
money rules). Inside the phone it behaves like the app: bottom navigation,
bottom sheets, sentence-builder flows, slide-to-confirm with a coin thumb,
springy motion that honours `prefers-reduced-motion`.

**48 screens** (Phases 1–3):

- **Phase 1 · MVP** — splash, onboarding, sign up, OTP, PIN, BVN/NIN KYC +
  tiers, home wallet, add money, send money (name resolution → sentence-builder
  amount → fee review → slide-to-send → PIN → receipt + pending variant), bills
  hub, airtime/data, electricity (meter validation + token receipt), cable TV,
  history, transaction detail with live-status timeline, categories, referrals,
  security centre, profile, notifications, empty/error/auto-refund states.
- **Phase 2** — purpose-based dollar card carousel, create card, card detail
  (fund/withdraw, freeze frosts the card), card settings, subscriptions with
  3-day renewal reminders, gift card catalogue/buy/PIN-gated code reveal, my
  gift cards, eSIM store + compatibility check + install QR/usage, rewards,
  spending analytics, budgets.
- **Phase 3** — NGN+USD wallets, USD wallet detail, convert with expiring quote
  and slide-to-convert coin, gift card selling (locked rate, duplicate/hold
  states, trade timeline + rejection), live rates + alerts, savings pockets
  (no interest), bill splitting with oversized-name picker, gadget shop,
  product detail, order tracking.

Phase 4 (international payments, AI assistant, business accounts, developer
API, merchant marketplace, USDC) is designed-for in the architecture doc but not
prototyped yet.

## Design system

Green on white. The numeral **7 is the logo**: its top bar is a crescent moon
(Lune), split two-tone with a sweeping tail. Wordmark is title case **Lune7**,
never all caps.

| Token | Hex | Use |
| --- | --- | --- |
| Deep Lune | `#063F2E` | Hero/balance card, logo, selected pills |
| Primary | `#0B6B45` | CTAs, links (AA contrast on white) |
| Vivid | `#00A86B` | Accents, charts, icons |
| Lime | `#B7F04A` | Sticker fills only — never text on white |
| Mint | `#E7F6EE` / `#F2FAF5` | Tile fills, washes, page ground |
| Ink | `#07150F` | Primary text |

Money rules on every screen: fees/rates before confirm, recipient/meter name
verified before payment, pending/successful/failed/reversed states (timeouts
stay pending), receipt + support reference on everything, automatic refunds on
provider-confirmed failures. Amounts are oversized with smaller grey kobo/cents
and tabular numerals.

## Repo structure

```
app/                  Next.js App Router: layout, page, globals.css, icon.svg
components/
  Prototype.tsx       Shell: screen index + phone frame + design notes
  Logo.tsx            Crescent-seven mark, wordmark, app icon (SVG only)
  ui.tsx              Shared primitives: sheets, PIN pad, slide-to-confirm, rows…
  screens-phase1.tsx  MVP screens
  screens-phase2.tsx  Cards, gift cards, eSIM, rewards, analytics, budgets
  screens-phase3.tsx  USD wallet, convert, selling, pockets, split, shop
lib/
  types.ts            Screen ids and navigation types
  data.ts             Screen index + Nigerian sample data
  format.ts           ₦/$ formatting, sample FX rate
docs/
  ARCHITECTURE.md     Full system architecture (backend, ledger, partners, regulation)
```

No binary assets — SVG/CSS only — so the repo stays light and reviewable.

## Next steps

1. Team review of this prototype; collect reactions per screen/phase.
2. Full logo kit (lockups, favicon/app-icon set, usage guide) once the mark is
   approved; trademark/company-name clearance for "Lune7".
3. Retain a fintech lawyer; settle the licensing route (partner bank/MMO first).
4. Provider sandboxes (two per category) and OpenAPI contracts.
5. Backend: FastAPI modular monolith + PostgreSQL ledger (see architecture doc).
6. React Native app reusing these design tokens, components and flows.
