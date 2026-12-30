import type { AppState, Currency, Transaction } from "../domain";

/** Service contract between the frontend and any backend.
 *  Mock adapter: lib/services/mock.ts (default, no backend needed).
 *  Real adapter: lib/services/http.ts — set NEXT_PUBLIC_API_URL and the same
 *  calls hit `POST /v1/...` endpoints. See docs/FRONTEND.md for the mapping.
 *  All amounts are integer minor units. Money-moving calls take an
 *  idempotency key and the user's transaction PIN, per ARCHITECTURE.md. */

export class ServiceError extends Error {
  constructor(message: string, public code = "error") { super(message); }
}

export interface Quote {
  id: string;
  from: Currency; to: Currency;
  fromMinor: number; toMinor: number;
  rate: number; feeMinor: number;
  expiresAt: number; // epoch ms
}

export interface Lune7Services {
  readonly mode: "mock" | "api";
  getState(): AppState;
  subscribe(listener: () => void): () => void;
  resetDemo(): void;

  auth: {
    signInDemo(): Promise<void>;
    signIn(email: string, pin: string): Promise<void>;
    signOut(): Promise<void>;
    startSignup(input: { fullName: string; email: string; phone: string; dateOfBirth: string }): Promise<void>;
    verifyOtp(code: string): Promise<void>;
    setPin(pin: string): Promise<void>;
    submitKyc(input: { idType: "BVN" | "NIN"; idNumber: string }): Promise<{ tier: number }>;
    verifyPin(pin: string): Promise<boolean>;
    changePin(current: string, next: string): Promise<void>;
  };

  wallets: {
    simulateDeposit(amountMinor: number): Promise<Transaction>;
    cardTopUp(amountMinor: number, cardLast4: string): Promise<Transaction>;
  };

  transfers: {
    resolveRecipient(bank: string, account: string): Promise<{ name: string }>;
    fee(amountMinor: number): number;
    send(input: { bank: string; account: string; name: string; amountMinor: number; note?: string; pin: string; idempotencyKey: string }): Promise<Transaction>;
  };

  bills: {
    buyAirtime(input: { network: string; phone: string; amountMinor: number; pin: string }): Promise<Transaction>;
    buyData(input: { network: string; phone: string; planId: string; pin: string }): Promise<Transaction>;
    validateMeter(disco: string, meter: string): Promise<{ name: string; address: string }>;
    buyElectricity(input: { disco: string; meter: string; name: string; amountMinor: number; pin: string }): Promise<Transaction>;
    validateSmartcard(provider: string, smartcard: string): Promise<{ name: string }>;
    buyCable(input: { provider: string; smartcard: string; name: string; packageLabel: string; pin: string }): Promise<Transaction>;
  };

  fx: {
    rate(): number;
    quote(from: Currency, to: Currency, fromMinor: number): Promise<Quote>;
    convert(quoteId: string, pin: string): Promise<Transaction>;
  };

  cards: {
    create(input: { label: string; purpose: string; variant: "deep" | "vivid" | "lime"; monthlyLimitMinor: number; fundMinor: number; pin: string }): Promise<string>;
    setFrozen(cardId: string, frozen: boolean): Promise<void>;
    fund(cardId: string, amountMinor: number, pin: string): Promise<void>;
    withdraw(cardId: string, amountMinor: number, pin: string): Promise<void>;
    updateSettings(cardId: string, patch: { monthlyLimitMinor?: number; onlinePayments?: boolean; atmWithdrawals?: boolean; label?: string; purpose?: string }): Promise<void>;
    setSubscriptionStatus(id: string, status: "active" | "paused" | "cancelled"): Promise<void>;
    setSubscriptionReminder(id: string, remind: boolean): Promise<void>;
  };

  giftCards: {
    buy(input: { brand: string; faceMinor: number; pin: string }): Promise<string>;
    reveal(id: string, pin: string): Promise<string>;
    markRedeemed(id: string): Promise<void>;
    sellQuote(brand: string, faceMinor: number): Promise<{ rate: number; payoutMinor: number; expiresAt: number }>;
    sell(input: { brand: string; faceMinor: number; code: string; rate: number; pin: string }): Promise<string>;
  };

  esim: {
    checkCompatibility(device: string): Promise<{ compatible: boolean; reason: string }>;
    buy(input: { country: string; planLabel: string; pin: string }): Promise<string>;
    activate(id: string): Promise<void>;
  };

  pockets: {
    create(input: { name: string; goalMinor: number; currency: Currency; autoSave: string }): Promise<string>;
    add(id: string, amountMinor: number, pin: string): Promise<void>;
    withdraw(id: string, amountMinor: number, pin: string): Promise<void>;
    setAutoPaused(id: string, paused: boolean): Promise<void>;
  };

  splits: {
    create(input: { title: string; totalMinor: number; members: { name: string; phone: string }[] }): Promise<string>;
    remind(id: string, memberName: string): Promise<void>;
    markPaid(id: string, memberName: string): Promise<void>;
  };

  shop: {
    checkout(input: { productId: string; address: string; pin: string }): Promise<string>;
    advanceOrder(id: string): Promise<void>;
    cancelOrder(id: string): Promise<void>;
  };

  account: {
    updateProfile(patch: { fullName?: string; email?: string; phone?: string }): Promise<void>;
    setSecurity(patch: Partial<AppState["security"]>): Promise<void>;
    revokeSession(id: string): Promise<void>;
    markNotificationRead(id: string): Promise<void>;
    markAllNotificationsRead(): Promise<void>;
    setBudget(category: string, limitMinor: number): Promise<void>;
    setTxCategory(txId: string, category: string): Promise<void>;
    addRateAlert(input: { direction: "above" | "below"; rate: number }): Promise<void>;
    toggleRateAlert(id: string): Promise<void>;
    deleteRateAlert(id: string): Promise<void>;
    redeemRewards(pin: string): Promise<Transaction>;
    claimReferral(id: string): Promise<void>;
  };
}
