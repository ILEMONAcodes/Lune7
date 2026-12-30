import type { PhaseGroup } from "./types";

/** Screen index shown beside the phone, labelled by PRD phase/feature. */
export const SCREEN_INDEX: PhaseGroup[] = [
  {
    phase: "Phase 1 · MVP",
    blurb: "Naira wallet, transfers, bills, security — the first public release.",
    screens: [
      { id: "splash", name: "Splash", feature: "Brand" },
      { id: "onboarding", name: "Onboarding", feature: "Onboarding" },
      { id: "signup", name: "Sign up", feature: "Accounts" },
      { id: "otp", name: "OTP verification", feature: "Accounts" },
      { id: "pin", name: "Set transaction PIN", feature: "Accounts" },
      { id: "kyc", name: "BVN / NIN KYC", feature: "KYC tiers" },
      { id: "home", name: "Home wallet", feature: "1a · Naira wallet" },
      { id: "add-money", name: "Add money", feature: "10 · Deposits" },
      { id: "send", name: "Send money", feature: "10 · Transfers" },
      { id: "bills", name: "Bills hub", feature: "4 · 5 · Bills" },
      { id: "airtime", name: "Airtime & data", feature: "4 · Airtime/data" },
      { id: "electricity", name: "Electricity", feature: "5 · Electricity" },
      { id: "cable", name: "Cable TV", feature: "5 · Cable TV" },
      { id: "history", name: "History", feature: "Traceable money" },
      { id: "tx-detail", name: "Transaction receipt", feature: "Live status" },
      { id: "categories", name: "Categories", feature: "21 · Categorisation" },
      { id: "referrals", name: "Referrals", feature: "24 · Referrals" },
      { id: "security", name: "Security centre", feature: "23 · Security" },
      { id: "profile", name: "Profile", feature: "Account" },
      { id: "notifications", name: "Notifications", feature: "Status updates" },
      { id: "states", name: "Empty / error / refund", feature: "Failure states" },
    ],
  },
  {
    phase: "Phase 2",
    blurb: "Dollar cards, gift card buying, eSIM, rewards, analytics, budgets.",
    screens: [
      { id: "cards", name: "Cards", feature: "2 · 11 · Dollar cards" },
      { id: "create-card", name: "Create card", feature: "11 · Multiple cards" },
      { id: "card-detail", name: "Card detail", feature: "2 · Fund / freeze" },
      { id: "card-settings", name: "Card settings", feature: "2 · Limits" },
      { id: "subscriptions", name: "Subscriptions", feature: "12 · Renewal reminders" },
      { id: "gift-cards", name: "Gift card catalogue", feature: "3a · Gift card buying" },
      { id: "gift-buy", name: "Buy gift card", feature: "3a · Code reveal" },
      { id: "my-gift-cards", name: "My gift cards", feature: "3a · Wallet" },
      { id: "esim", name: "eSIM store", feature: "7 · eSIM" },
      { id: "esim-detail", name: "eSIM install & usage", feature: "7 · eSIM" },
      { id: "rewards", name: "Rewards", feature: "18 · Cashback" },
      { id: "analytics", name: "Spending analytics", feature: "20 · Analytics" },
      { id: "budgets", name: "Budgets", feature: "21 · Budgets" },
    ],
  },
  {
    phase: "Phase 3",
    blurb: "USD wallet, gift card selling, pockets, splitting, gadget shop.",
    screens: [
      { id: "wallets", name: "Wallets", feature: "1a · 1b · NGN + USD" },
      { id: "usd-wallet", name: "USD wallet", feature: "1b · USD wallet" },
      { id: "convert", name: "Convert", feature: "1b · FX quote" },
      { id: "sell-gift-card", name: "Sell gift card", feature: "3b · Gift card selling" },
      { id: "trade-status", name: "Trade status", feature: "3b · Review desk" },
      { id: "rates", name: "Live rates & alerts", feature: "15 · Rate alerts" },
      { id: "pockets", name: "Savings pockets", feature: "13 · Pockets" },
      { id: "create-pocket", name: "Create pocket", feature: "13 · Auto-save" },
      { id: "pocket-detail", name: "Pocket detail", feature: "13 · Goal progress" },
      { id: "split", name: "Split a bill", feature: "14 · Bill splitting" },
      { id: "group-detail", name: "Group detail", feature: "14 · Who has paid" },
      { id: "shop", name: "Gadget shop", feature: "8 · Marketplace" },
      { id: "product", name: "Product detail", feature: "8 · Marketplace" },
      { id: "order-tracking", name: "Order tracking", feature: "8 · Delivery" },
    ],
  },
];

export const SCREEN_COUNT = SCREEN_INDEX.reduce((n, g) => n + g.screens.length, 0);

/* ---------------- Sample data (prototype only, no real money) ---------------- */

export const USER = {
  firstName: "Adaeze",
  fullName: "Adaeze Okafor",
  phone: "+234 803 555 0142",
  accountNumber: "0123456789",
  bank: "Lune7 (partner bank)",
  ngnBalance: 284750.5,
  usdBalance: 527.83,
  kycTier: 2,
};

export type Tx = {
  id: string;
  title: string;
  detail: string;
  amount: number; // signed NGN
  status: "successful" | "pending" | "failed" | "reversed";
  category: string;
  icon: string;
  ref: string;
};

export const TRANSACTIONS: Tx[] = [
  { id: "t1", title: "Salary — Techpoint", detail: "Today, 09:15", amount: 450000, status: "successful", category: "Income", icon: "↓", ref: "LN7-884120" },
  { id: "t2", title: "Ikeja Electric", detail: "Today, 08:02", amount: -15000, status: "successful", category: "Bills", icon: "⚡", ref: "LN7-884097" },
  { id: "t3", title: "Transfer to Femi Adebayo", detail: "Yesterday, 16:40", amount: -25025, status: "pending", category: "Transfers", icon: "↗", ref: "LN7-883910" },
  { id: "t4", title: "MTN data 10GB", detail: "Yesterday, 13:30", amount: -3500, status: "successful", category: "Airtime", icon: "◎", ref: "LN7-883855" },
  { id: "t5", title: "DSTV Compact", detail: "Mon, 19:12", amount: -15700, status: "failed", category: "Bills", icon: "▣", ref: "LN7-883501" },
  { id: "t6", title: "Auto-refund — DSTV", detail: "Mon, 19:14", amount: 15700, status: "reversed", category: "Refunds", icon: "↩", ref: "LN7-883502" },
  { id: "t7", title: "Chicken Republic", detail: "Sun, 14:05", amount: -8900, status: "successful", category: "Food", icon: "◐", ref: "LN7-883210" },
  { id: "t8", title: "Referral reward", detail: "Sat, 10:00", amount: 1000, status: "successful", category: "Rewards", icon: "★", ref: "LN7-882990" },
];

export const BANKS = ["GTBank", "Access Bank", "First Bank", "UBA", "Zenith Bank", "Kuda", "OPay", "Moniepoint"];

export const PEOPLE = [
  { name: "Femi", full: "Femi Adebayo", bank: "GTBank", colour: "#00A86B" },
  { name: "Ines", full: "Ines Duarte", bank: "Access Bank", colour: "#0B6B45" },
  { name: "Otto", full: "Otto Bello", bank: "Kuda", colour: "#B7F04A" },
  { name: "Yuki", full: "Yuki Tanaka", bank: "Zenith Bank", colour: "#16C784" },
  { name: "Marlo", full: "Marlo Eze", bank: "UBA", colour: "#063F2E" },
  { name: "Priya", full: "Priya Nair", bank: "First Bank", colour: "#7ED3A8" },
];

export type PurposeCard = {
  id: string; label: string; purpose: string; balance: number;
  last4: string; variant: "deep" | "vivid" | "lime"; limit: number;
};

export const CARDS: PurposeCard[] = [
  { id: "c1", label: "Subscriptions", purpose: "Netflix, Spotify, iCloud", balance: 84.2, last4: "4417", variant: "deep", limit: 120 },
  { id: "c2", label: "Ads", purpose: "Meta + Google ads", balance: 312.55, last4: "9021", variant: "vivid", limit: 500 },
  { id: "c3", label: "Shopping", purpose: "Amazon, AliExpress", balance: 46.1, last4: "7730", variant: "lime", limit: 200 },
];

export const SUBSCRIPTIONS = [
  { name: "Netflix", amount: 12.99, renews: "in 3 days", card: "Subscriptions", warn: true },
  { name: "Spotify", amount: 6.99, renews: "in 9 days", card: "Subscriptions", warn: false },
  { name: "iCloud+", amount: 2.99, renews: "in 14 days", card: "Subscriptions", warn: false },
  { name: "Canva Pro", amount: 14.99, renews: "in 21 days", card: "Ads", warn: false },
];

export const GIFT_BRANDS = [
  { name: "Apple", country: "US", rate: 1420, category: "Tech" },
  { name: "Amazon", country: "US", rate: 1385, category: "Shopping" },
  { name: "Steam", country: "US", rate: 1310, category: "Gaming" },
  { name: "PlayStation", country: "US", rate: 1295, category: "Gaming" },
  { name: "Netflix", country: "US", rate: 1240, category: "Streaming" },
  { name: "Xbox", country: "UK", rate: 1215, category: "Gaming" },
  { name: "Google Play", country: "US", rate: 1180, category: "Tech" },
  { name: "Sephora", country: "US", rate: 1090, category: "Shopping" },
];

export const ESIM_DESTINATIONS = [
  { country: "United Kingdom", flag: "GB", from: 8500, plans: "1GB · 7 days" },
  { country: "United States", flag: "US", from: 11200, plans: "1GB · 7 days" },
  { country: "UAE (Dubai)", flag: "AE", from: 9800, plans: "1GB · 7 days" },
  { country: "Ghana", flag: "GH", from: 4200, plans: "1GB · 7 days" },
  { country: "South Africa", flag: "ZA", from: 6100, plans: "1GB · 7 days" },
  { country: "Canada", flag: "CA", from: 10400, plans: "1GB · 7 days" },
];

export const POCKETS = [
  { id: "p1", name: "Rent", saved: 420000, goal: 900000, currency: "NGN", auto: "₦25,000 every Friday" },
  { id: "p2", name: "School fees", saved: 180000, goal: 250000, currency: "NGN", auto: "₦10,000 every Monday" },
  { id: "p3", name: "Travel — London", saved: 640, goal: 1500, currency: "USD", auto: "$50 every month" },
  { id: "p4", name: "Emergency", saved: 95000, goal: 300000, currency: "NGN", auto: "Paused" },
];

export const GADGETS = [
  { id: "g1", name: "iPhone 16 · 128GB", price: 1185000, tag: "Phones", stock: "In stock", glyph: "▯" },
  { id: "g2", name: "Samsung Galaxy A55", price: 465000, tag: "Phones", stock: "In stock", glyph: "▯" },
  { id: "g3", name: "AirPods Pro (2nd gen)", price: 385000, tag: "Audio", stock: "Only 3 left", glyph: "◉" },
  { id: "g4", name: "MacBook Air M3", price: 1690000, tag: "Laptops", stock: "In stock", glyph: "▭" },
  { id: "g5", name: "Apple Watch SE", price: 395000, tag: "Wearables", stock: "In stock", glyph: "◎" },
  { id: "g6", name: "Oraimo FreePods 4", price: 42000, tag: "Audio", stock: "In stock", glyph: "◉" },
];

export const CATEGORIES = [
  { name: "Food", pct: 35, amount: 99768, colour: "#063F2E" },
  { name: "Shopping", pct: 30, amount: 85515, colour: "#0B6B45" },
  { name: "Transport", pct: 20, amount: 57010, colour: "#00A86B" },
  { name: "Bills", pct: 15, amount: 42758, colour: "#7ED3A8" },
];
