# Lune7 — frontend application

**Lune7** is one app where Nigerians hold money, pay bills, spend
internationally and buy digital products — competing on money that is always
traceable (live status for every transaction, automatic refunds),
purpose-based dollar cards, and honest fees shown before you confirm.

This repository is the **complete frontend, built fully** — a real Next.js
application with proper routes, a responsive app shell, and full client-side
state. It is **frontend only**: there is no backend here. A typed service
layer (`lib/services/`) runs against a realistic mock adapter by default, so
every flow works end to end on demo data; set `NEXT_PUBLIC_API_URL` and the
same screens talk to the real API. See [docs/FRONTEND.md](docs/FRONTEND.md)
for the contract and endpoint mapping, and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system design.

> ⚠️ **Preview status:** demo data only — no real money, and no partner or
> licence is signed yet. Fees, rates and balances are illustrative.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`,
`npm run typecheck`. Requires Node ≥ 20. **No environment variables needed**
for mock mode.

**Demo login:** `adaeze@lune7.app` · PIN `1234` — or tap "Try the live demo"
on the landing page. Creating a new account works too (OTP is `123456` in
preview). State persists in your browser; reset it from Profile.

## Deploy on Vercel

1. Import the repository in Vercel. Framework preset: **Next.js**.
2. Root directory: **repo root**. No environment variables for mock mode.
3. Deploy. To go live against a backend later, set
   `NEXT_PUBLIC_API_URL=https://api.…` and redeploy — nothing else changes.

## What's inside

**Public:** marketing landing (features by phase, traceable-money story,
honest fees, FAQ), sign-up → OTP → PIN → BVN/NIN KYC with tiered limits,
sign-in, brand kit page.

**The app** (sidebar on desktop, floating bottom nav on phone):

- **Phase 1 · MVP** — NGN wallet with dedicated account number, add money,
  sentence-builder send flow (name resolution → fee review → slide-to-send →
  PIN → live-status receipt), bills hub, airtime/data, electricity (meter
  validation + token receipt), cable TV, history with search/filters,
  transaction receipts with timeline + support reference, categories,
  referrals, security centre (biometrics, one active device, limits,
  sessions, freeze), profile, notifications.
- **Phase 2** — purpose-based dollar cards (create, fund/withdraw,
  frost-freeze, per-card limits and settings), subscriptions with 3-day
  renewal reminders, gift card catalogue/buy/PIN-gated reveal, eSIM store
  with compatibility check + install QR + usage, rewards, spending
  analytics, budgets.
- **Phase 3** — USD wallet, convert on an expiring quote with flipping-coin
  slide, gift card selling (locked rate, duplicate rejection, review
  timeline, rejection reasons), live rates + alerts, savings pockets
  (no interest, said plainly), bill splitting, gadget shop with order
  tracking.

**State is real:** balances change after sends/bills/conversions, pending
transactions settle, failed bills auto-refund, cards freeze, pockets fill,
splits collect, orders advance — and it all survives reload. Failure paths
are demoable: numbers ending `0000` fail at the provider; gift-card codes
containing `BAD` are rejected in review.

PWA-ready (manifest, icons, theme colour), SEO/OG metadata, SVG/CSS only —
no binary assets.

## Design system

Green on white. The numeral **7 is the logo**: its top bar is a crescent
moon, split two-tone with a sweeping tail. Wordmark is title case **Lune7**,
never all caps.

| Token | Hex | Use |
| --- | --- | --- |
| Deep Lune | `#063F2E` | Logo, balance card, selected pills |
| Primary | `#0B6B45` | CTAs, links (AA contrast on white) |
| Vivid | `#00A86B` | Accents, charts, logo tail |
| Lime | `#B7F04A` | Sticker fills only — never text on white |
| Mint | `#E7F6EE` / `#F2FAF5` | Tile fills, washes |
| Ink | `#07150F` | Primary text |

Money rules on every screen: fees/rates before confirm, recipient/meter
name verified before payment, pending/successful/failed/reversed states
(timeouts stay pending), receipt + support reference on everything,
automatic refunds on provider-confirmed failures. Amounts are oversized
with smaller grey kobo/cents and tabular numerals. Springy motion honours
`prefers-reduced-motion`.

## Repo structure

```
app/                  Routes: landing, auth, /app/* product, /brand, manifest
components/           Landing, Auth, Shell, Dashboard, Send, Bills, History,
                      Cards, GiftEsim, Money, Account, ui primitives, Logo
lib/
  domain.ts           Types (integer minor units) + catalogues
  format.ts           ₦/$ formatting
  services/           Typed contract + mock adapter + HTTP adapter + seed
docs/
  FRONTEND.md         Service contract, endpoint map, demo notes
  ARCHITECTURE.md     Full system architecture (backend, ledger, partners)
  BRAND.md            Logo kit and usage rules
public/brand/         Logo SVGs, lockups, app icon, design tokens
```

## Next steps

1. Team review of this frontend; collect reactions per flow.
2. Backend team implements the `Lune7Services` contract
   ([docs/FRONTEND.md](docs/FRONTEND.md)) — FastAPI + PostgreSQL ledger per
   [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — then set
   `NEXT_PUBLIC_API_URL`.
3. Fintech lawyer + licensing route (partner bank/MMO first); provider
   sandboxes two per category.
4. Trademark/company-name clearance for "Lune7"; outline the wordmark.
5. React Native app reusing these tokens, components and flows.
