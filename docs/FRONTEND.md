# Lune7 frontend — how it is built and how the backend plugs in

This repo is the **complete Lune7 frontend** (Next.js App Router + TypeScript).
There is **no backend in this repo**. The UI talks to a typed service layer;
by default a mock adapter serves realistic seeded data with simulated latency
and status transitions, persisted in `localStorage`, so the whole product can
be reviewed end to end. Point one env var at the real API and the same UI
talks to it — no component changes.

## The one switch

```bash
# .env.local — leave unset for mock mode (team preview)
NEXT_PUBLIC_API_URL=https://api.lune7.example
```

- Unset → `lib/services/mock.ts` (seeded demo data, status transitions,
  auto-refunds, expiring quotes, duplicate-code rejection).
- Set → `lib/services/http.ts` calls `POST /v1/...` endpoints and re-syncs
  state from `GET /v1/me/state` after every mutation.

The contract both adapters implement is `Lune7Services` in
`lib/services/types.ts`. If the backend team changes a shape, change it there
and TypeScript will flag every screen that cares.

## Money conventions (match the ledger, see ARCHITECTURE.md)

- All amounts are **integer minor units** (kobo / cents) with a currency code.
  Formatting lives in `lib/format.ts`; user input is parsed by `parseAmount`.
- Money-moving calls take the **transaction PIN** and, for transfers, an
  **idempotency key** (HTTP: `X-Transaction-Pin` + `Idempotency-Key` headers).
- Transaction states: `pending → successful | failed | reversed`. Timeouts
  stay pending; failed bill orders auto-refund; every transaction carries a
  support `reference` and a `timeline` the receipt page renders.
- Fees/rates are quoted **before** confirm; FX and gift-card-sell quotes carry
  an `expiresAt` the UI counts down and enforces.

## Endpoint mapping (HTTP adapter)

| Service call | Endpoint |
| --- | --- |
| `auth.signIn / signUp / verifyOtp / setPin / changePin` | `POST /v1/auth/sign-in`, `/auth/sign-up`, `/auth/otp/verify`, `/auth/pin`, `/auth/pin/change` |
| `auth.submitKyc` | `POST /v1/kyc` |
| state sync after mutations | `GET /v1/me/state` (returns the `AppState` shape) |
| `transfers.resolveRecipient` | `POST /v1/transfers/name-enquiry` |
| `transfers.send` | `POST /v1/transfers` |
| `bills.*` | `POST /v1/bills/airtime`, `/data`, `/electricity/validate`, `/electricity`, `/cable/validate`, `/cable` |
| `fx.quote / convert` | `POST /v1/fx/quote`, `/fx/convert` |
| `cards.*` | `POST /v1/cards`, `/cards/:id/freeze|unfreeze|fund|withdraw|settings` |
| `giftCards.*` | `POST /v1/gift-cards/buy`, `/:id/reveal`, `/sell/quote`, `/sell` |
| `esim.*` | `POST /v1/esim/compatibility`, `/esim/buy`, `/esim/:id/activate` |
| `pockets.*`, `splits.*`, `shop.*` | `POST /v1/pockets…`, `/v1/splits…`, `/v1/shop/checkout`, `/shop/orders/:id/cancel` |
| `account.*` | `POST /v1/me/profile`, `/me/security`, `/me/sessions/:id/revoke`, `/notifications…`, `/budgets`, `/rates/alerts…`, `/rewards/redeem`, `/referrals/:id/claim` |

Error envelope: `{ "error": { "message": "Human sentence", "code": "..." } }`
with a non-2xx status. The UI shows `message` verbatim, so write it for users.

## Route map

Public: `/` landing · `/sign-in` · `/sign-up` → `/otp` → `/pin` → `/kyc` ·
`/brand` brand kit.

App (behind session, sidebar on desktop / floating bottom nav on phone):
`/app` dashboard · `/app/send` · `/app/add-money` · `/app/wallets` ·
`/app/convert` · `/app/bills` (+`/airtime` `/electricity` `/cable`) ·
`/app/history` (+`/[id]` receipt) · `/app/categories` · `/app/cards`
(+`/new`, `/[id]`, `/[id]/settings`) · `/app/subscriptions` ·
`/app/gift-cards` (+`/buy`, `/my`, `/sell`, `/trades/[id]`) · `/app/rates` ·
`/app/esim` (+`/buy`, `/[id]`) · `/app/pockets` (+`/new`, `/[id]`) ·
`/app/splits` (+`/new`, `/[id]`) · `/app/shop` (+`/[id]`, `/orders`,
`/orders/[id]`) · `/app/referrals` · `/app/rewards` · `/app/analytics` ·
`/app/notifications` · `/app/security` · `/app/profile`.

## Code layout

```
app/                 Routes (thin wrappers) + globals.css design system
components/
  Landing.tsx        Marketing home
  Auth.tsx           Sign in/up, OTP, PIN, KYC
  Shell.tsx          Sidebar / bottom-nav app shell + session guard
  Dashboard.tsx      Home, add money, wallets, convert
  Send.tsx           Sentence-builder transfer flow
  Bills.tsx          Bills hub, airtime/data, electricity, cable
  History.tsx        History, receipt, categories
  Cards.tsx          Purpose cards, create/detail/settings, subscriptions
  GiftEsim.tsx       Gift cards buy/sell/my/trades, rates, eSIM
  Money.tsx          Pockets, splits, shop, referrals, rewards, analytics
  Account.tsx        Security, profile, notifications, brand page
  ui.tsx             Sheets, PIN pad, slide-to-confirm, rows, pills
  Logo.tsx           Crescent-seven mark + title-case Lune7 wordmark
lib/
  domain.ts          Types + catalogues (banks, brands, gadgets…)
  format.ts          Minor-unit money formatting
  services/          types.ts contract · mock.ts · http.ts · seed.ts · store.ts
```

## Demo mode notes

- Demo login: `adaeze@lune7.app` / PIN `1234` (or "Try the live demo").
  Sign-up OTP is `123456`. Reset anytime from Profile → Reset demo data.
- Failure paths are demoable on purpose: account/meter/smartcard/phone ending
  `0000` fails at the provider and auto-refunds; gift-card codes containing
  `BAD` are rejected by the reviewer; the seeded code `AMZN-USED-CODE-0001`
  is a duplicate. Pending transfers settle after ~3 seconds like a webhook.
- State persists in `localStorage` (`lune7-state-v1`) — balances, history,
  cards, pockets, splits and orders survive reloads.

## Design rules (do not break)

Green on white: Deep `#063F2E`, Primary `#0B6B45`, Vivid `#00A86B` (accents
only), Lime `#B7F04A` (fills with ink text, **never lime text on white**),
Mint `#E7F6EE`. Wordmark is title case **Lune7**, never all caps. Amounts
oversized with smaller grey kobo/cents, tabular numerals. Springy motion
(`--spring`), sheets over full-screen takeovers, state shown on the object
(freeze frosts the card). `prefers-reduced-motion` is honoured globally.
