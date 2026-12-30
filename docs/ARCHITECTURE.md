# Lune7 — System Architecture

> Status: **design document, Draft v0.1** (30 Dec 2026), derived from the Lune7 PRD.
> This repository currently contains **only the frontend prototype**. No backend,
> partner, or licence described here is signed or built yet. Every provider named
> below is a *candidate to evaluate*, not a contracted partner.

Lune7 is one app where Nigerians hold money, pay bills, spend internationally and
buy digital products. It competes on **traceable money** (a live status for every
transaction and automatic refunds), **purpose-based cards** with per-card limits
and renewal reminders, and **business controls** consumer apps do not offer.

We launch a narrow, licensed core first, then add regulated products as approvals
and partners land. An API does **not** give Lune7 permission to hold money or run
a regulated service — engage a fintech lawyer before writing production wallet code.

---

## 1. System context

```mermaid
flowchart TB
    subgraph Clients
        MA["Mobile app<br/>React Native + TypeScript"]
        WA["Web / admin / business<br/>Next.js + TypeScript"]
        API_C["Developer API clients<br/>(Phase 4)"]
    end

    subgraph Lune7["Lune7 platform (modular monolith + worker)"]
        GW["Edge: WAF, rate limits, TLS"]
        CORE["Core API — FastAPI<br/>auth · wallets · transfers · bills · cards · orders"]
        WORKER["Worker — Celery<br/>webhooks · reconciliation · notifications · refunds"]
        LEDGER[("PostgreSQL<br/>ledger of record")]
        REDIS[("Redis<br/>cache · rate limits · locks")]
        QUEUE[["RabbitMQ + outbox table"]]
        FILES[("S3-compatible storage<br/>in Nigeria — KYC & gift card images")]
    end

    subgraph Partners["Licensed partners & providers (candidates, unsigned)"]
        BANK["Licensed bank / MMO<br/>wallet float, virtual accounts"]
        PAY["Paystack · Flutterwave · Monnify<br/>collections & payouts"]
        KYC["Dojah · Smile ID · Prembly<br/>BVN / NIN / liveness"]
        ISSUER["Card issuer<br/>Maplerad · Sudo · Bridgecard · Brails"]
        BILLS["VTpass · Reloadly<br/>airtime, data, electricity, TV"]
        GC["Reloadly · Cardexrate · Prestmit<br/>gift card buy / sell"]
        ESIM["Airalo Partner API v2<br/>eSIM"]
        COMMS["Termii · Amazon SES · Firebase<br/>SMS · email · push"]
        FX["Licensed FX dealer / IMTO<br/>international transfers"]
    end

    MA --> GW
    WA --> GW
    API_C --> GW
    GW --> CORE
    CORE --> LEDGER
    CORE --> REDIS
    CORE --> QUEUE
    QUEUE --> WORKER
    WORKER --> LEDGER
    CORE --> FILES
    CORE -. "provider adapters" .-> BANK
    CORE -.-> PAY
    CORE -.-> KYC
    CORE -.-> ISSUER
    CORE -.-> BILLS
    CORE -.-> GC
    CORE -.-> ESIM
    WORKER -.-> COMMS
    CORE -.-> FX
    PAY -. "signed webhooks" .-> WORKER
    BANK -. "signed webhooks" .-> WORKER
```

**Shape of the system:** start as a **modular monolith** (one FastAPI codebase,
clear module boundaries per product area) with a **separate worker process** for
anything asynchronous. Split services only when load or compliance demands it.
Skip Kubernetes and microservices until then.

Every external provider sits behind **our own adapter interface**, so a provider
can be swapped without changing the app or the ledger.

---

## 2. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Mobile | React Native + TypeScript | One codebase; the web developer can help. (Flutter is acceptable if the mobile dev is much stronger in it.) |
| Web, admin, business dashboard | Next.js + TypeScript | Shares skills and types with mobile. **This repo is the first slice: the team-preview frontend.** |
| Backend | FastAPI (Python), Pydantic, SQLAlchemy, Alembic | Typed APIs, OpenAPI built in, safe migrations |
| Database & ledger | PostgreSQL, standby + point-in-time recovery | Transactions and row locks for money |
| Cache & rate limits | Redis | Never the record of balances |
| Background jobs | Celery + RabbitMQ + outbox table | Retries without losing payment events |
| Auth | Short-lived access tokens, rotating refresh tokens, Argon2 for passwords/PINs, MFA for staff | Limits account takeover |
| Secrets & encryption | Vault or in-country KMS | Keys kept apart from data |
| Files | S3-compatible storage **in Nigeria** | KYC and gift card images |
| Edge | WAF / DDoS protection (e.g. Cloudflare) | Confirm it meets the data-localisation rule |
| Delivery | Docker, Terraform, GitHub Actions | Repeatable deployments |
| Monitoring | OpenTelemetry, Prometheus, Grafana, Loki, self-hosted Sentry | Keeps logs with payment data in Nigeria |
| Security scanning | Dependabot, Semgrep, Gitleaks | Catches vulnerable code and leaked keys |
| Testing | pytest, Playwright, Maestro, k6 | API, web, mobile, load |

---

## 3. The ledger (the heart of the system)

Rules that never bend:

- **Amounts are integers in minor units** (kobo, cents) with a currency code.
  No floating point anywhere near money.
- Every transaction writes **balanced debit and credit entries**. Entries are
  **never edited** — only reversed with a new entry.
- Funds are **held on initiation** and settled or released on the final provider
  status. A provider timeout stays **pending** until verified — never guessed.
- Each request carries an **idempotency key**; a retry never charges twice.
- Transaction states: `pending → successful | failed | reversed`.
- Fees and exchange rates are shown **before** the user confirms; conversion
  needs an accepted quote with an expiry time.
- Every completed transaction has a **receipt and a support reference**.
- **Daily reconciliation** matches the ledger against bank and provider
  statements. Target: zero unexplained differences.
- Failed bill orders **auto-refund** to the wallet after the provider confirms
  failure. Deposits credit **once**, after a verified webhook (signature checked,
  then the provider re-queried before crediting).

### Money movement sequence

```mermaid
sequenceDiagram
    actor U as User (app)
    participant API as Core API
    participant L as Ledger (Postgres)
    participant P as Provider (adapter)
    participant W as Worker

    U->>API: POST /transfers (idempotency key, PIN)
    API->>API: Validate recipient name, limits, KYC tier
    API->>L: Hold funds (balanced debit/credit, state=pending)
    API-->>U: 202 pending + support reference
    API->>P: Execute payout
    alt Provider confirms
        P-->>W: Signed webhook
        W->>P: Re-query status (never trust webhook alone)
        W->>L: Settle hold (state=successful)
        W-->>U: Push / SMS receipt
    else Provider fails
        P-->>W: Failure webhook
        W->>L: Release hold / reversal entry (state=failed → refunded)
        W-->>U: Auto-refund notification
    else Timeout / unknown
        Note over API,W: Stays pending. Worker polls status<br/>until verified. Money is held, never guessed.
    end
```

### Core records

| Record | Holds |
| --- | --- |
| `User`, `Business`, `Member` | Identity, roles, KYC tier |
| `Account` | Currency, type (user, fee, float, suspense) |
| `Transaction`, `LedgerEntry` | Type, state, idempotency key, debits and credits |
| `ProviderRequest`, `WebhookEvent` | References, raw responses with secrets removed |
| `Card`, `Order`, `GiftCardTrade` | Product state and provider IDs |
| `AuditLog`, `RiskFlag`, `Ticket` | Staff actions, alerts, disputes |

---

## 4. API contracts

- **OpenAPI first:** contracts are agreed before a sprint so web and mobile build
  against mocks. FastAPI generates the spec from Pydantic models.
- Versioned routes (`/v1/...`), consistent error envelope, cursor pagination.
- All money-moving endpoints require an `Idempotency-Key` header.
- Webhooks: verify signature → persist raw event → re-query provider → apply
  state transition exactly once (outbox pattern for our own outbound events).
- Developer API (Phase 4): sandbox, scoped keys, IP allow-list, signed webhooks,
  idempotency, rate limits.

---

## 5. Identity, security, risk

- Sign up with phone + email, OTP, then a transaction PIN. BVN or NIN with a
  liveness check; limits rise with KYC tier. One verified identity per person;
  under-18s blocked.
- Security centre: biometric login, **one active device**, transaction limits,
  card freeze, session history, and a **24-hour reduced limit after activating a
  new device** (CBN requirement for instant payments).
- TLS everywhere; BVN, NIN and gift card codes encrypted at field level.
- Card numbers are displayed through the issuer and **never stored by Lune7**
  (keeps PCI DSS scope small). Decline reasons are shown, with the issuer's
  repeat-decline rules.
- Secrets in a managed vault; staff access by role with MFA. Balance changes in
  the admin console need **two approvers**. In-app support tickets link to the
  transaction they concern.
- Independent penetration test before launch and before the developer API.
- Top risks and responses: double spend/credit (DB locks, idempotency,
  concurrency tests), stolen gift cards (review, holds, seller limits), card
  issuer programme termination (backup issuer, balance-recovery terms), account
  takeover / SIM swap (device binding, PIN, biometrics, cooling-off), FX movement
  (expiring quotes, limited exposure), prefunded float exhaustion (balance
  alerts, automatic product pause).

**Targets:** 99.9% core API availability; 95% of responses under 500 ms excluding
providers; no committed transaction lost on a single-server failure; recovery
under 1 hour. **Fail safe:** when a result is unknown, hold the money and verify.

---

## 6. Providers (candidates — none signed)

Keep one primary and one backup per category where possible. Before integration,
require a sandbox, signed webhooks, a status-query endpoint, settlement reports
and written SLAs. Test keys live in environment variables, never in the repo or
the app; save working requests in a shared Postman collection before writing each
adapter; test failure, timeout, pending, reversal, duplicate request, delayed
webhook and provider downtime.

| Need | Candidates | Check before signing |
| --- | --- | --- |
| Virtual accounts, collections, payouts | Paystack, Flutterwave, Monnify (also BaseOne, Paga, Interswitch) | Who legally holds wallet funds |
| BVN, NIN, liveness | Dojah, Smile ID, Prembly | Accuracy, price per check, data location |
| Virtual dollar cards | Maplerad, Sudo Africa, Bridgecard, Brails | Operating status, fees, decline/termination rules (one directory lists Bridgecard as inactive — verify) |
| Airtime, data, electricity, TV | VTpass, Reloadly (also NPay, Clubkonnect) | Refund handling, uptime, commission |
| Gift card buying | Reloadly | Brand coverage, margins |
| Gift card selling | Cardexrate, Prestmit, Cardtonic (waitlist) | Rejection reasons, payout timing, who bears fraud losses, due diligence. Lune7 still needs seller checks, holds, dispute handling |
| eSIM | Airalo Partner API (**build on v2**; v1 retires 2027), eSIM Go | Partner terms |
| SMS, email, push | Termii, Amazon SES, Firebase | OTP delivery rates |
| FX / international | Licensed FX dealer or IMTO | Licence, corridors, settlement time |
| Stablecoins (Phase 4) | Circle, Yellow Card, Arc | Testnet only until licensed |

Sandbox plan: start with seven (Paystack, Flutterwave, Sudo Africa, Brails,
Reloadly, Dojah with test identities only, Airalo) and mock anything awaiting
approval. A sandbox does not mean commercial approval. Supabase or similar may
host the **prototype** with test data; production payment data must sit in Nigeria.

---

## 7. Regulatory gates

**Payment data must stay in Nigeria from 1 January 2027** (CBN localisation rule —
covers logs, backups, disaster recovery, and restricts offshore access). Confirm
how it applies to Lune7 and to each provider. Rules below were checked
30 Dec 2026, mostly via law-firm and trade summaries; counsel must verify against
the original circulars.

| Activity | What applies | Plan |
| --- | --- | --- |
| Holding wallet funds | Mobile Money Operator licence (~₦2bn capital) | Partner with a licensed bank/operator |
| Collections & processing | PSSP licence (~₦100m); cannot hold customer funds | Licensed partner first; apply later if justified |
| Dollar cards | No specific CBN circular found; issuer + card-network rules | Legal opinion + issuer due diligence |
| FX / international transfers | Dealer licences need ₦10–20bn capital (Dec 2026 circulars) | Licensed dealer or IMTO |
| USDC wallet | CBN virtual-asset rules; global stablecoins generally need a local licensed issuer; other VASPs ~₦1bn | Defer; SEC rules may also apply |
| Personal data | Nigeria Data Protection Act 2023 | Consent, retention, breach process, DPO |
| AML & fraud | KYC tiers, monitoring, sanctions screening, STRs | Named compliance officer before launch |

Also confirm: company registration, consumer-protection duties, tax on fees,
gift card brand terms, app-store financial-services policies, and whether
"Lune7" is clear for company and trademark registration.

**Not in scope:** lending, interest on savings, peer-to-peer crypto trading,
physical cards.

---

## 8. Release phases

```mermaid
flowchart LR
    P1["Phase 1 · MVP<br/>Naira wallet · transfers/deposits<br/>airtime/data · electricity/cable<br/>security centre · categorisation · referrals"]
    P2["Phase 2<br/>Virtual dollar cards · multiple cards<br/>subscriptions + reminders · gift card buying<br/>eSIM · rewards · analytics · budgets"]
    P3["Phase 3<br/>Gift card selling · live rates/alerts<br/>USD wallet · savings pockets<br/>bill splitting · gadget marketplace"]
    P4["Phase 4<br/>International payments · AI assistant (read-only)<br/>business accounts · developer API<br/>merchant marketplace · USDC wallet"]
    P1 --> P2 --> P3 --> P4
```

Each phase is gated: licensed wallet partner (P1), card-issuer approval + FX
source (P2), review desk/off-takers and licensed USD partner (P3), IMTO/FX
licence and CBN virtual-asset route (P4). The frontend in this repo prototypes
Phases 1–3 so the team can review the full experience before partners land.

Product rules worth repeating per area:

- **Cards:** create, fund, withdraw, freeze, unfreeze, close in-app; label,
  purpose and limit per card; recurring-charge detection with a reminder
  **3 days before renewal** if the balance is short.
- **Bills:** validate meter/smartcard and show the customer name before payment;
  electricity tokens in-app and by SMS/email; eSIM compatibility checked before
  purchase, install code + usage shown.
- **Gift cards:** buying by brand/country, codes encrypted and revealed only to
  the buyer; selling shows a locked rate, reviewer approves/rejects with a
  reason, payment after approval only, duplicates rejected, first-time and
  high-value sellers held; rate alerts notify at the chosen rate.
- **Money management:** savings pockets move money between the user's own
  balances (no interest); bill splitting creates requests and shows who paid;
  transactions auto-categorised, user-correctable, with monthly budgets.
- **International:** countries, delivery time, rate and total cost before
  sending; sanctions screening; purpose of payment collected.
- **AI assistant (P4):** answers about the user's own spending; read-only, cannot
  move money, no investment advice; card numbers/BVN/NIN never sent to the model.
- **Loyalty/referrals:** rewards credit only after settlement; referral payout
  requires KYC + first transaction; self-referral blocked.
- **Business/API (P4):** owner/admin/approver/employee roles; employee cards
  with per-transaction and monthly limits, approvals, receipt uploads.

---

## 9. Deployment topology

**Now (this repo):** frontend-only prototype on **Vercel** for team preview.
No environment variables, no backend, sample data only. Import the GitHub repo
into Vercel, framework preset Next.js, root directory = repo root, deploy.

**Production (later):**

- Mobile app via App Store / Play Store (React Native), web/admin on Vercel or
  equivalent — **but** anything touching payment data (API, ledger, logs,
  backups, files) hosted **in Nigeria** per the localisation rule.
- Core API + worker as containers (Docker) behind WAF/TLS; PostgreSQL with
  standby + PITR; Redis; RabbitMQ; object storage in-country.
- CI: GitHub Actions (lint, typecheck, tests, security scans) → staging →
  production with migrations gated on review. Ledger/money-movement changes
  need a second backend reviewer.
- Observability in-country: OpenTelemetry traces, Prometheus/Grafana metrics,
  Loki logs, self-hosted Sentry, provider success-rate and reconciliation
  dashboards, float-balance alerts.

Team shape assumed by the PRD: five engineers (3 backend, 1 web frontend,
1 mobile) plus named owners for product, design, QA, compliance and support.

**First two weeks:** retain a fintech lawyer and settle the licensing route;
request sandboxes/pricing from two providers per category; choose Nigerian
hosting for payment data; design the ledger and its concurrency tests; design
onboarding, wallet and bill-payment screens (this prototype is that start); get
written terms from at least three gift card buyback providers.

---

## 10. This repository

Frontend prototype only — see the [README](../README.md) for run/deploy
instructions and the screen inventory. Design tokens and motion rules live in
`app/globals.css` and the design-notes panel on the page itself, structured so
they translate directly to the React Native app.
