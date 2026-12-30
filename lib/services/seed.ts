import type { AppState, Transaction } from "../domain";
import { PEOPLE } from "../domain";

export const DEMO_EMAIL = "adaeze@lune7.app";
export const DEMO_PIN = "1234";
export const DEMO_OTP = "123456";

/** Demo-only PIN hash. The real backend uses Argon2 (see ARCHITECTURE.md). */
export function hashPin(pin: string): string {
  let h = 5381;
  for (const c of pin) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return "demo$" + h.toString(16);
}

const now = Date.now();
const iso = (minsAgo: number) => new Date(now - minsAgo * 60000).toISOString();
let seq = 884200;
export const nextRef = () => "LN7-" + ++seq;
export const uid = (p: string) => p + Math.random().toString(36).slice(2, 9);

function tx(partial: Partial<Transaction> & Pick<Transaction, "title" | "amountMinor" | "status" | "category" | "kind">): Transaction {
  const createdAt = partial.createdAt ?? iso(60);
  return {
    id: uid("tx_"), detail: "", currency: "NGN", feeMinor: 0, reference: nextRef(),
    timeline: [
      { label: "Request received", at: createdAt, done: true },
      { label: partial.status === "pending" ? "With provider — waiting for confirmation" : "Provider confirmed", at: createdAt, done: partial.status !== "pending" },
      { label: partial.status === "reversed" ? "Reversed to your wallet" : partial.status === "failed" ? "Failed — no money left your wallet" : "Completed", at: createdAt, done: partial.status !== "pending" },
    ],
    ...partial, createdAt,
  };
}
export { tx as makeTx };

export function seedState(): AppState {
  return {
    version: 1,
    user: {
      id: "usr_demo", firstName: "Adaeze", fullName: "Adaeze Okafor", email: DEMO_EMAIL,
      phone: "+234 803 555 0142", dateOfBirth: "1996-04-18", kycTier: 2,
      accountNumber: "0123456789", referralCode: "ADAEZE7", pinHash: hashPin(DEMO_PIN),
      createdAt: iso(60 * 24 * 90),
    },
    session: null,
    pendingSignup: null,
    wallets: [
      { currency: "NGN", balanceMinor: 28475050, heldMinor: 2502500 },
      { currency: "USD", balanceMinor: 52783, heldMinor: 0 },
    ],
    transactions: [
      tx({ title: "Salary — Techpoint", detail: "Bank transfer in", amountMinor: 45000000, status: "successful", category: "Income", kind: "deposit", createdAt: iso(180) }),
      tx({ title: "Ikeja Electric", detail: "Prepaid token · Meter 04512367890", amountMinor: -1500000, status: "successful", category: "Bills", kind: "electricity", token: "1234 5678 9012 3456 7890", createdAt: iso(260) }),
      tx({ title: "Transfer to Femi Adebayo", detail: "GTBank ····6789", amountMinor: -2500000, feeMinor: 2500, status: "pending", category: "Transfers", kind: "transfer", counterparty: "Femi Adebayo", createdAt: iso(60 * 20) }),
      tx({ title: "MTN data 10GB", detail: "0803 555 0142", amountMinor: -350000, status: "successful", category: "Airtime", kind: "data", createdAt: iso(60 * 26) }),
      tx({ title: "DStv Compact", detail: "Smartcard 7012345678", amountMinor: -1570000, status: "failed", category: "Bills", kind: "cable", createdAt: iso(60 * 24 * 3) }),
      tx({ title: "Auto-refund — DStv", detail: "Provider confirmed failure", amountMinor: 1570000, status: "reversed", category: "Refunds", kind: "refund", createdAt: iso(60 * 24 * 3 - 2) }),
      tx({ title: "Chicken Republic", detail: "Card ····4417", amountMinor: -890000, status: "successful", category: "Food", kind: "card", createdAt: iso(60 * 24 * 4) }),
      tx({ title: "Referral reward", detail: "Chiamaka completed KYC + first transfer", amountMinor: 100000, status: "successful", category: "Rewards", kind: "referral", createdAt: iso(60 * 24 * 5) }),
      tx({ title: "Converted NGN → USD", detail: "$60.00 at ₦1,648.20/$", amountMinor: -9889200, status: "successful", category: "FX", kind: "convert", createdAt: iso(60 * 24 * 6) }),
      tx({ title: "Pocket top-up — Rent", detail: "Auto-save", amountMinor: -2500000, status: "successful", category: "Savings", kind: "pocket", createdAt: iso(60 * 24 * 7) }),
    ],
    cards: [
      { id: "card_subs", label: "Subscriptions", purpose: "Netflix, Spotify, iCloud", balanceMinor: 8420, last4: "4417", variant: "deep", monthlyLimitMinor: 12000, frozen: false, onlinePayments: true, atmWithdrawals: false, createdAt: iso(60 * 24 * 60) },
      { id: "card_ads", label: "Ads", purpose: "Meta + Google ads", balanceMinor: 31255, last4: "9021", variant: "vivid", monthlyLimitMinor: 50000, frozen: false, onlinePayments: true, atmWithdrawals: false, createdAt: iso(60 * 24 * 45) },
      { id: "card_shop", label: "Shopping", purpose: "Amazon, AliExpress", balanceMinor: 4610, last4: "7730", variant: "lime", monthlyLimitMinor: 20000, frozen: true, onlinePayments: true, atmWithdrawals: false, createdAt: iso(60 * 24 * 20) },
    ],
    subscriptions: [
      { id: "sub1", name: "Netflix", amountMinor: 1299, renewsInDays: 3, cardId: "card_subs", status: "active", remind: true },
      { id: "sub2", name: "Spotify", amountMinor: 699, renewsInDays: 9, cardId: "card_subs", status: "active", remind: true },
      { id: "sub3", name: "iCloud+", amountMinor: 299, renewsInDays: 14, cardId: "card_subs", status: "active", remind: false },
      { id: "sub4", name: "Canva Pro", amountMinor: 1499, renewsInDays: 21, cardId: "card_ads", status: "active", remind: true },
    ],
    giftCards: [
      { id: "gc1", brand: "Apple", country: "US", faceMinor: 2500, code: "X7K2-9PLM-Q4RD-88TZ", status: "active", boughtAt: iso(60 * 24 * 2) },
      { id: "gc2", brand: "Steam", country: "US", faceMinor: 1000, code: "STM4-77KD-02PX-991Q", status: "redeemed", boughtAt: iso(60 * 24 * 12) },
    ],
    trades: [
      { id: "tr1", brand: "Amazon", country: "US", faceMinor: 5000, rate: 1385, payoutMinor: 6925000, codeLast4: "77KD", status: "paid", reference: "LN7-TRD-1042", createdAt: iso(60 * 24 * 9) },
    ],
    usedGiftCodes: ["X7K2-9PLM-Q4RD-88TZ", "STM4-77KD-02PX-991Q", "AMZN-USED-CODE-0001"],
    esims: [
      { id: "es1", country: "United Kingdom", plan: "5GB · 30 days", dataTotalMb: 5120, dataUsedMb: 1740, status: "active", activationCode: "LPA:1$lune7.example$UK-8842-1190", expiresAt: iso(-60 * 24 * 18) },
    ],
    pockets: [
      { id: "pk1", name: "Rent", savedMinor: 42000000, goalMinor: 90000000, currency: "NGN", autoSave: "₦25,000 every Friday", autoPaused: false },
      { id: "pk2", name: "School fees", savedMinor: 18000000, goalMinor: 25000000, currency: "NGN", autoSave: "₦10,000 every Monday", autoPaused: false },
      { id: "pk3", name: "Travel — London", savedMinor: 64000, goalMinor: 150000, currency: "USD", autoSave: "$50 every month", autoPaused: false },
      { id: "pk4", name: "Emergency", savedMinor: 9500000, goalMinor: 30000000, currency: "NGN", autoSave: "Paused", autoPaused: true },
    ],
    splits: [
      { id: "sp1", title: "Dinner at Nok by Alara", totalMinor: 6400000, createdAt: iso(60 * 24 * 2), status: "collecting", members: [
        { name: "Femi Adebayo", phone: "0803 555 0101", paid: true },
        { name: "Ines Duarte", phone: "0805 555 0102", paid: true },
        { name: "Otto Bello", phone: "0812 555 0103", paid: false },
        { name: "Marlo Eze", phone: "0905 555 0104", paid: false },
      ] },
    ],
    orders: [
      { id: "od1", productId: "g6", productName: "Oraimo FreePods 4", priceMinor: 4200000, status: "in-transit", address: "14 Adeola Odeku St, Victoria Island, Lagos", reference: "LN7-ORD-5521", createdAt: iso(60 * 24 * 2) },
    ],
    notifications: [
      { id: "n1", title: "Transfer still pending", body: "₦25,000 to Femi Adebayo is with the receiving bank. We will update you the moment it lands — no need to send again.", at: iso(45), read: false, href: "/app/history" },
      { id: "n2", title: "Netflix renews in 3 days", body: "$12.99 will leave your Subscriptions card. Balance $84.20 — you are covered.", at: iso(60 * 5), read: false, href: "/app/subscriptions" },
      { id: "n3", title: "Auto-refund sent", body: "DStv confirmed the failure, so ₦15,700 is back in your wallet.", at: iso(60 * 24 * 3), read: true, href: "/app/history" },
      { id: "n4", title: "Rate alert", body: "USD/NGN crossed ₦1,650. Your alert was set to above ₦1,640.", at: iso(60 * 24 * 4), read: true, href: "/app/rates" },
    ],
    budgets: [
      { category: "Food", limitMinor: 12000000 },
      { category: "Transport", limitMinor: 6000000 },
      { category: "Shopping", limitMinor: 10000000 },
      { category: "Bills", limitMinor: 8000000 },
    ],
    rateAlerts: [{ id: "ra1", pair: "USD/NGN", direction: "above", rate: 1640, active: true }],
    referrals: [
      { id: "rf1", name: "Chiamaka Nwosu", stage: "rewarded", rewardMinor: 100000 },
      { id: "rf2", name: "Tunde Bakare", stage: "kyc-done", rewardMinor: 100000 },
      { id: "rf3", name: "Zainab Yusuf", stage: "signed-up", rewardMinor: 100000 },
    ],
    rewardsPoints: 2480,
    sessions: [
      { id: "se1", device: "This browser · Lagos", location: "Lagos, Nigeria", lastActive: iso(2), current: true },
      { id: "se2", device: "iPhone 15 · Lune7 app", location: "Abuja, Nigeria", lastActive: iso(60 * 30), current: false },
    ],
    security: { biometrics: true, oneActiveDevice: true, dailyLimitMinor: 50000000, newDeviceCoolingOff: false, frozen: false },
    beneficiaries: PEOPLE.slice(0, 4).map((p) => ({ name: p.name, bank: p.bank, account: p.account })),
  };
}
