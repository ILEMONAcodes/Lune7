import { getState, setState, subscribe } from "./store";
import { ServiceError, type Lune7Services } from "./types";

/** Real-API adapter. Activated by NEXT_PUBLIC_API_URL (e.g. https://api.lune7.app).
 *  Every method maps to a versioned endpoint from docs/ARCHITECTURE.md and
 *  then re-syncs local state from GET /v1/me/state, so the UI renders exactly
 *  what the server says. Money-moving calls send Idempotency-Key + PIN. */
export function createHttpServices(baseUrl: string): Lune7Services {
  const base = baseUrl.replace(/\/$/, "");
  async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = getState().session?.token;
    const res = await fetch(`${base}/v1${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      let message = `Request failed (${res.status})`;
      try { const body = await res.json(); message = body?.error?.message ?? message; } catch { /* keep default */ }
      throw new ServiceError(message, String(res.status));
    }
    return res.json() as Promise<T>;
  }
  const post = <T,>(path: string, body: unknown, headers?: Record<string, string>) =>
    call<T>(path, { method: "POST", body: JSON.stringify(body), headers });
  async function sync() {
    const fresh = await call<ReturnType<typeof getState>>("/me/state");
    setState((d) => Object.assign(d, fresh));
  }
  async function mutate<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
    const out = await post<T>(path, body, headers);
    await sync();
    return out;
  }
  const pin = (p: string) => ({ "X-Transaction-Pin": p });

  return {
    mode: "api",
    getState, subscribe,
    resetDemo: () => { throw new ServiceError("Demo reset is only available in mock mode."); },
    auth: {
      signInDemo: async () => { throw new ServiceError("Demo sign-in is only available in mock mode."); },
      signIn: async (email, p) => { const r = await post<{ token: string }>("/auth/sign-in", { email, pin: p }); setState((d) => { d.session = { token: r.token, device: "This browser" }; }); await sync(); },
      signOut: async () => { await post("/auth/sign-out", {}); setState((d) => { d.session = null; }); },
      startSignup: async (input) => { await post("/auth/sign-up", input); },
      verifyOtp: async (code) => { await post("/auth/otp/verify", { code }); },
      setPin: async (p) => { const r = await post<{ token: string }>("/auth/pin", { pin: p }); setState((d) => { d.session = { token: r.token, device: "This browser" }; }); await sync(); },
      submitKyc: async (input) => mutate("/kyc", input),
      verifyPin: async (p) => { try { await post("/auth/pin/verify", { pin: p }); return true; } catch { return false; } },
      changePin: async (current, next) => { await mutate("/auth/pin/change", { current, next }); },
    },
    wallets: {
      simulateDeposit: async () => { throw new ServiceError("Deposits arrive by bank transfer to your virtual account."); },
      cardTopUp: async (amountMinor, cardLast4) => mutate("/wallets/ngn/top-up", { amountMinor, cardLast4 }),
    },
    transfers: {
      resolveRecipient: async (bank, account) => post("/transfers/name-enquiry", { bank, account }),
      fee: (amountMinor) => (amountMinor <= 500000 ? 1000 : amountMinor <= 5000000 ? 2500 : 5000),
      send: async ({ pin: p, idempotencyKey, ...body }) =>
        mutate("/transfers", body, { ...pin(p), "Idempotency-Key": idempotencyKey }),
    },
    bills: {
      buyAirtime: async ({ pin: p, ...body }) => mutate("/bills/airtime", body, pin(p)),
      buyData: async ({ pin: p, ...body }) => mutate("/bills/data", body, pin(p)),
      validateMeter: async (disco, meter) => post("/bills/electricity/validate", { disco, meter }),
      buyElectricity: async ({ pin: p, ...body }) => mutate("/bills/electricity", body, pin(p)),
      validateSmartcard: async (provider, smartcard) => post("/bills/cable/validate", { provider, smartcard }),
      buyCable: async ({ pin: p, ...body }) => mutate("/bills/cable", body, pin(p)),
    },
    fx: {
      rate: () => 0, // live rate comes from quote(); UI shows quote rate
      quote: async (from, to, fromMinor) => post("/fx/quote", { from, to, fromMinor }),
      convert: async (quoteId, p) => mutate("/fx/convert", { quoteId }, pin(p)),
    },
    cards: {
      create: async ({ pin: p, ...body }) => (await mutate<{ id: string }>("/cards", body, pin(p))).id,
      setFrozen: async (id, frozen) => { await mutate(`/cards/${id}/${frozen ? "freeze" : "unfreeze"}`, {}); },
      fund: async (id, amountMinor, p) => { await mutate(`/cards/${id}/fund`, { amountMinor }, pin(p)); },
      withdraw: async (id, amountMinor, p) => { await mutate(`/cards/${id}/withdraw`, { amountMinor }, pin(p)); },
      updateSettings: async (id, patch) => { await mutate(`/cards/${id}/settings`, patch); },
      setSubscriptionStatus: async (id, status) => { await mutate(`/subscriptions/${id}/status`, { status }); },
      setSubscriptionReminder: async (id, remind) => { await mutate(`/subscriptions/${id}/reminder`, { remind }); },
    },
    giftCards: {
      buy: async ({ pin: p, ...body }) => (await mutate<{ id: string }>("/gift-cards/buy", body, pin(p))).id,
      reveal: async (id, p) => (await post<{ code: string }>(`/gift-cards/${id}/reveal`, {}, pin(p))).code,
      markRedeemed: async (id) => { await mutate(`/gift-cards/${id}/redeemed`, {}); },
      sellQuote: async (brand, faceMinor) => post("/gift-cards/sell/quote", { brand, faceMinor }),
      sell: async ({ pin: p, ...body }) => (await mutate<{ id: string }>("/gift-cards/sell", body, pin(p))).id,
    },
    esim: {
      checkCompatibility: async (device) => post("/esim/compatibility", { device }),
      buy: async ({ pin: p, ...body }) => (await mutate<{ id: string }>("/esim/buy", body, pin(p))).id,
      activate: async (id) => { await mutate(`/esim/${id}/activate`, {}); },
    },
    pockets: {
      create: async (body) => (await mutate<{ id: string }>("/pockets", body)).id,
      add: async (id, amountMinor, p) => { await mutate(`/pockets/${id}/add`, { amountMinor }, pin(p)); },
      withdraw: async (id, amountMinor, p) => { await mutate(`/pockets/${id}/withdraw`, { amountMinor }, pin(p)); },
      setAutoPaused: async (id, paused) => { await mutate(`/pockets/${id}/auto-save`, { paused }); },
    },
    splits: {
      create: async (body) => (await mutate<{ id: string }>("/splits", body)).id,
      remind: async (id, memberName) => { await mutate(`/splits/${id}/remind`, { memberName }); },
      markPaid: async (id, memberName) => { await mutate(`/splits/${id}/paid`, { memberName }); },
    },
    shop: {
      checkout: async ({ pin: p, ...body }) => (await mutate<{ id: string }>("/shop/checkout", body, pin(p))).id,
      advanceOrder: async () => { throw new ServiceError("Order status is updated by the fulfilment team."); },
      cancelOrder: async (id) => { await mutate(`/shop/orders/${id}/cancel`, {}); },
    },
    account: {
      updateProfile: async (patch) => { await mutate("/me/profile", patch); },
      setSecurity: async (patch) => { await mutate("/me/security", patch); },
      revokeSession: async (id) => { await mutate(`/me/sessions/${id}/revoke`, {}); },
      markNotificationRead: async (id) => { await mutate(`/notifications/${id}/read`, {}); },
      markAllNotificationsRead: async () => { await mutate("/notifications/read-all", {}); },
      setBudget: async (category, limitMinor) => { await mutate("/budgets", { category, limitMinor }); },
      setTxCategory: async (txId, category) => { await mutate(`/transactions/${txId}/category`, { category }); },
      addRateAlert: async (body) => { await mutate("/rates/alerts", body); },
      toggleRateAlert: async (id) => { await mutate(`/rates/alerts/${id}/toggle`, {}); },
      deleteRateAlert: async (id) => { await mutate(`/rates/alerts/${id}/delete`, {}); },
      redeemRewards: async (p) => mutate("/rewards/redeem", {}, pin(p)),
      claimReferral: async (id) => { await mutate(`/referrals/${id}/claim`, {}); },
    },
  };
}
