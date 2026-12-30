/** Lune7 domain model. Money is integer minor units (kobo / cents) everywhere,
 *  matching the backend ledger contract in docs/ARCHITECTURE.md. */

export type Currency = "NGN" | "USD";
export type TxStatus = "pending" | "successful" | "failed" | "reversed";

export interface User {
  id: string;
  firstName: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  kycTier: 0 | 1 | 2 | 3;
  accountNumber: string;
  referralCode: string;
  pinHash: string;
  createdAt: string;
}

export interface Wallet {
  currency: Currency;
  balanceMinor: number;
  heldMinor: number;
}

export interface Transaction {
  id: string;
  title: string;
  detail: string;
  /** Signed minor units in `currency`. */
  amountMinor: number;
  currency: Currency;
  feeMinor: number;
  status: TxStatus;
  category: string;
  kind: string;
  reference: string;
  createdAt: string;
  counterparty?: string;
  token?: string;
  note?: string;
  timeline: { label: string; at: string; done: boolean }[];
}

export interface PurposeCard {
  id: string;
  label: string;
  purpose: string;
  balanceMinor: number; // USD cents
  last4: string;
  variant: "deep" | "vivid" | "lime";
  monthlyLimitMinor: number;
  frozen: boolean;
  onlinePayments: boolean;
  atmWithdrawals: boolean;
  createdAt: string;
}

export interface Subscription {
  id: string;
  name: string;
  amountMinor: number; // USD cents
  renewsInDays: number;
  cardId: string;
  status: "active" | "paused" | "cancelled";
  remind: boolean;
}

export interface OwnedGiftCard {
  id: string;
  brand: string;
  country: string;
  faceMinor: number; // USD cents
  code: string;
  status: "active" | "redeemed";
  boughtAt: string;
}

export type TradeStatus = "in-review" | "approved" | "rejected" | "paid";
export interface GiftCardTrade {
  id: string;
  brand: string;
  country: string;
  faceMinor: number;
  rate: number; // NGN per USD
  payoutMinor: number; // kobo
  codeLast4: string;
  status: TradeStatus;
  reason?: string;
  reference: string;
  createdAt: string;
}

export interface Esim {
  id: string;
  country: string;
  plan: string;
  dataTotalMb: number;
  dataUsedMb: number;
  status: "ready" | "active" | "expired";
  activationCode: string;
  expiresAt: string;
}

export interface Pocket {
  id: string;
  name: string;
  savedMinor: number;
  goalMinor: number;
  currency: Currency;
  autoSave: string;
  autoPaused: boolean;
}

export interface SplitMember { name: string; phone: string; paid: boolean }
export interface BillSplit {
  id: string;
  title: string;
  totalMinor: number;
  members: SplitMember[];
  createdAt: string;
  status: "collecting" | "settled";
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  priceMinor: number;
  status: "confirmed" | "packed" | "in-transit" | "delivered" | "cancelled";
  address: string;
  reference: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href?: string;
}

export interface Budget { category: string; limitMinor: number }
export interface RateAlert { id: string; pair: string; direction: "above" | "below"; rate: number; active: boolean }
export interface Referral { id: string; name: string; stage: "invited" | "signed-up" | "kyc-done" | "rewarded"; rewardMinor: number }
export interface Session { id: string; device: string; location: string; lastActive: string; current: boolean }

export interface SecuritySettings {
  biometrics: boolean;
  oneActiveDevice: boolean;
  dailyLimitMinor: number;
  newDeviceCoolingOff: boolean;
  frozen: boolean;
}

export interface AppState {
  version: number;
  user: User | null;
  session: { token: string; device: string } | null;
  pendingSignup: { fullName: string; email: string; phone: string; dateOfBirth: string } | null;
  wallets: Wallet[];
  transactions: Transaction[];
  cards: PurposeCard[];
  subscriptions: Subscription[];
  giftCards: OwnedGiftCard[];
  trades: GiftCardTrade[];
  usedGiftCodes: string[];
  esims: Esim[];
  pockets: Pocket[];
  splits: BillSplit[];
  orders: Order[];
  notifications: AppNotification[];
  budgets: Budget[];
  rateAlerts: RateAlert[];
  referrals: Referral[];
  rewardsPoints: number;
  sessions: Session[];
  security: SecuritySettings;
  beneficiaries: { name: string; bank: string; account: string }[];
}

/* Catalogue data (would come from GET /v1/catalogue/* on the real API) */
export const BANKS = ["GTBank", "Access Bank", "First Bank", "UBA", "Zenith Bank", "Kuda", "OPay", "Moniepoint", "Fidelity Bank", "Sterling Bank"];
export const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];
export const DATA_PLANS = [
  { id: "d1", label: "1GB · 30 days", priceMinor: 80000 },
  { id: "d2", label: "3GB · 30 days", priceMinor: 200000 },
  { id: "d3", label: "10GB · 30 days", priceMinor: 350000 },
  { id: "d4", label: "25GB · 30 days", priceMinor: 800000 },
];
export const DISCOS = ["Ikeja Electric", "Eko Electricity", "Abuja Electricity (AEDC)", "Port Harcourt Electricity", "Kano Electricity", "Enugu Electricity"];
export const CABLE_PROVIDERS = [
  { name: "DStv", packages: [{ label: "Padi", priceMinor: 440000 }, { label: "Yanga", priceMinor: 610000 }, { label: "Compact", priceMinor: 1570000 }, { label: "Premium", priceMinor: 3700000 }] },
  { name: "GOtv", packages: [{ label: "Smallie", priceMinor: 190000 }, { label: "Jolli", priceMinor: 480000 }, { label: "Max", priceMinor: 720000 }] },
  { name: "StarTimes", packages: [{ label: "Nova", priceMinor: 210000 }, { label: "Basic", priceMinor: 420000 }, { label: "Classic", priceMinor: 600000 }] },
];
export const GIFT_BRANDS = [
  { name: "Apple", country: "US", rate: 1420, category: "Tech", colour: "#063F2E" },
  { name: "Amazon", country: "US", rate: 1385, category: "Shopping", colour: "#0B6B45" },
  { name: "Steam", country: "US", rate: 1310, category: "Gaming", colour: "#00A86B" },
  { name: "PlayStation", country: "US", rate: 1295, category: "Gaming", colour: "#16C784" },
  { name: "Netflix", country: "US", rate: 1240, category: "Streaming", colour: "#0B6B45" },
  { name: "Xbox", country: "UK", rate: 1215, category: "Gaming", colour: "#063F2E" },
  { name: "Google Play", country: "US", rate: 1180, category: "Tech", colour: "#00A86B" },
  { name: "Sephora", country: "US", rate: 1090, category: "Shopping", colour: "#7ED3A8" },
];
export const ESIM_DESTINATIONS = [
  { country: "United Kingdom", code: "GB", fromMinor: 850000, plans: [{ label: "1GB · 7 days", priceMinor: 850000, dataMb: 1024 }, { label: "5GB · 30 days", priceMinor: 2400000, dataMb: 5120 }, { label: "10GB · 30 days", priceMinor: 3900000, dataMb: 10240 }] },
  { country: "United States", code: "US", fromMinor: 1120000, plans: [{ label: "1GB · 7 days", priceMinor: 1120000, dataMb: 1024 }, { label: "5GB · 30 days", priceMinor: 3100000, dataMb: 5120 }] },
  { country: "UAE (Dubai)", code: "AE", fromMinor: 980000, plans: [{ label: "1GB · 7 days", priceMinor: 980000, dataMb: 1024 }, { label: "3GB · 30 days", priceMinor: 2200000, dataMb: 3072 }] },
  { country: "Ghana", code: "GH", fromMinor: 420000, plans: [{ label: "1GB · 7 days", priceMinor: 420000, dataMb: 1024 }, { label: "5GB · 30 days", priceMinor: 1500000, dataMb: 5120 }] },
  { country: "South Africa", code: "ZA", fromMinor: 610000, plans: [{ label: "1GB · 7 days", priceMinor: 610000, dataMb: 1024 }, { label: "5GB · 30 days", priceMinor: 1800000, dataMb: 5120 }] },
  { country: "Canada", code: "CA", fromMinor: 1040000, plans: [{ label: "1GB · 7 days", priceMinor: 1040000, dataMb: 1024 }, { label: "5GB · 30 days", priceMinor: 2900000, dataMb: 5120 }] },
];
export const GADGETS = [
  { id: "g1", name: "iPhone 16 · 128GB", priceMinor: 118500000, tag: "Phones", stock: "In stock", blurb: "A18 chip, 48MP camera, USB-C. Nigerian warranty, sealed in box.", glyph: "▯" },
  { id: "g2", name: "Samsung Galaxy A55", priceMinor: 46500000, tag: "Phones", stock: "In stock", blurb: "6.6-inch AMOLED, 5,000mAh battery, IP67 water resistance.", glyph: "▯" },
  { id: "g3", name: "AirPods Pro (2nd gen)", priceMinor: 38500000, tag: "Audio", stock: "Only 3 left", blurb: "Active noise cancellation, USB-C case, up to 30 hours total.", glyph: "◉" },
  { id: "g4", name: "MacBook Air M3", priceMinor: 169000000, tag: "Laptops", stock: "In stock", blurb: "13-inch, 16GB RAM, 256GB SSD. Midnight finish.", glyph: "▭" },
  { id: "g5", name: "Apple Watch SE", priceMinor: 39500000, tag: "Wearables", stock: "In stock", blurb: "GPS, heart-rate and sleep tracking, swim-proof.", glyph: "◎" },
  { id: "g6", name: "Oraimo FreePods 4", priceMinor: 4200000, tag: "Audio", stock: "In stock", blurb: "36-hour playtime, clear-call mics, fast charge.", glyph: "◉" },
];
export const CATEGORIES = ["Income", "Transfers", "Bills", "Airtime", "Food", "Transport", "Shopping", "Cards", "Gift cards", "eSIM", "Savings", "Rewards", "Refunds", "FX", "Gadgets", "Other"];
export const PEOPLE = [
  { name: "Femi Adebayo", bank: "GTBank", account: "0123456789" },
  { name: "Ines Duarte", bank: "Access Bank", account: "0987654321" },
  { name: "Otto Bello", bank: "Kuda", account: "2012345678" },
  { name: "Yuki Tanaka", bank: "Zenith Bank", account: "2212345678" },
  { name: "Marlo Eze", bank: "UBA", account: "2112345678" },
  { name: "Priya Nair", bank: "First Bank", account: "3012345678" },
];
