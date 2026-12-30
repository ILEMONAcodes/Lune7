import { DATA_PLANS, ESIM_DESTINATIONS, GADGETS, GIFT_BRANDS, PEOPLE, type AppState, type Transaction } from "../domain";
import { getState, resetState, setState, subscribe } from "./store";
import { DEMO_EMAIL, DEMO_OTP, DEMO_PIN, hashPin, makeTx, nextRef, uid } from "./seed";
import { ServiceError, type Lune7Services, type Quote } from "./types";

/** Mock adapter: realistic seeded data, simulated latency and status
 *  transitions, persisted in localStorage. This is the ONLY place demo
 *  behaviour lives — swapping to the real API replaces this file's
 *  implementation, nothing in the UI changes. */

const wait = (ms = 550) => new Promise((r) => setTimeout(r, ms));
const FX_RATE = 1650.25; // illustrative USD/NGN
const quotes = new Map<string, Quote>();

function wallet(s: AppState, currency: "NGN" | "USD") {
  return s.wallets.find((w) => w.currency === currency)!;
}
function requirePin(s: AppState, pin: string) {
  if (!s.user || s.user.pinHash !== hashPin(pin)) throw new ServiceError("That PIN is not correct. Try again.", "bad-pin");
  if (s.security.frozen) throw new ServiceError("Your account is frozen. Unfreeze it in Security centre first.", "frozen");
}
function requireFunds(s: AppState, currency: "NGN" | "USD", amountMinor: number) {
  const w = wallet(s, currency);
  if (w.balanceMinor - w.heldMinor < amountMinor)
    throw new ServiceError(`Insufficient ${currency} balance for this payment.`, "insufficient");
}
function notify(s: AppState, title: string, body: string, href?: string) {
  s.notifications.unshift({ id: uid("n_"), title, body, at: new Date().toISOString(), read: false, href });
}
function pushTx(s: AppState, tx: Transaction) {
  s.transactions.unshift(tx);
  s.rewardsPoints += Math.max(0, Math.floor(Math.abs(tx.amountMinor) / 100000));
}
/** Pending → successful/failed after a delay, like a provider webhook. */
function settleLater(txId: string, outcome: "successful" | "failed", refundTitle?: string) {
  setTimeout(() => {
    setState((s) => {
      const tx = s.transactions.find((t) => t.id === txId);
      if (!tx || tx.status !== "pending") return;
      const w = wallet(s, tx.currency);
      if (outcome === "successful") {
        tx.status = "successful";
        w.heldMinor = Math.max(0, w.heldMinor - Math.abs(tx.amountMinor) - tx.feeMinor);
        w.balanceMinor -= Math.abs(tx.amountMinor) + tx.feeMinor;
        tx.timeline = tx.timeline.map((t) => ({ ...t, done: true, label: t.label.replace("With provider — waiting for confirmation", "Provider confirmed") }));
        notify(s, "Payment successful", `${tx.title} is complete. Reference ${tx.reference}.`, `/app/history/${tx.id}`);
      } else {
        tx.status = "failed";
        w.heldMinor = Math.max(0, w.heldMinor - Math.abs(tx.amountMinor) - tx.feeMinor);
        tx.timeline = tx.timeline.map((t) => ({ ...t, done: true }));
        const refund = makeTx({
          title: refundTitle ?? `Auto-refund — ${tx.title}`, detail: "Provider confirmed failure; money returned automatically",
          amountMinor: Math.abs(tx.amountMinor) + tx.feeMinor, currency: tx.currency,
          status: "reversed", category: "Refunds", kind: "refund",
        });
        s.transactions.unshift(refund);
        notify(s, "Auto-refund sent", `${tx.title} failed at the provider, so your money is back in your wallet.`, `/app/history/${refund.id}`);
      }
    });
  }, 3200);
}
function holdAndCreate(s: AppState, tx: Transaction) {
  const w = wallet(s, tx.currency);
  w.heldMinor += Math.abs(tx.amountMinor) + tx.feeMinor;
  pushTx(s, tx);
}

export const mockServices: Lune7Services = {
  mode: "mock",
  getState, subscribe,
  resetDemo: () => { resetState(); },

  auth: {
    async signInDemo() {
      await wait(350);
      setState((s) => { s.session = { token: uid("tok_"), device: "This browser" }; });
    },
    async signIn(email, pin) {
      await wait();
      const s = getState();
      if (!s.user || s.user.email.toLowerCase() !== email.trim().toLowerCase())
        throw new ServiceError(`No Lune7 account for that email in this preview. Use the demo account (${DEMO_EMAIL}) or create an account.`, "no-account");
      if (s.user.pinHash !== hashPin(pin)) throw new ServiceError("That PIN is not correct.", "bad-pin");
      setState((d) => { d.session = { token: uid("tok_"), device: "This browser" }; });
    },
    async signOut() { await wait(200); setState((s) => { s.session = null; }); },
    async startSignup(input) {
      await wait();
      const age = (Date.now() - new Date(input.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000);
      if (age < 18) throw new ServiceError("You must be 18 or older to open a Lune7 account.", "under-18");
      setState((s) => { s.pendingSignup = input; });
    },
    async verifyOtp(code) {
      await wait();
      if (code !== DEMO_OTP) throw new ServiceError(`That code is not right. In this preview the code is ${DEMO_OTP}.`, "bad-otp");
      const s = getState();
      if (!s.pendingSignup) throw new ServiceError("Start sign-up again so we know who you are.", "no-signup");
      const p = s.pendingSignup;
      setState((d) => {
        d.user = {
          id: uid("usr_"), firstName: p.fullName.split(" ")[0], fullName: p.fullName, email: p.email,
          phone: p.phone, dateOfBirth: p.dateOfBirth, kycTier: 0,
          accountNumber: String(1000000000 + Math.floor(Math.random() * 899999999)),
          referralCode: p.fullName.split(" ")[0].toUpperCase().replace(/[^A-Z]/g, "") + "7",
          pinHash: "", createdAt: new Date().toISOString(),
        };
        d.wallets = [{ currency: "NGN", balanceMinor: 0, heldMinor: 0 }, { currency: "USD", balanceMinor: 0, heldMinor: 0 }];
        d.transactions = []; d.cards = []; d.subscriptions = []; d.giftCards = []; d.trades = [];
        d.esims = []; d.pockets = []; d.splits = []; d.orders = []; d.referrals = [];
        d.rewardsPoints = 0; d.pendingSignup = null;
        d.notifications = [{ id: uid("n_"), title: "Welcome to Lune7", body: "Add money to your wallet to make your first payment. Every transaction shows its live status here.", at: new Date().toISOString(), read: false, href: "/app/add-money" }];
      });
    },
    async setPin(pin) {
      await wait();
      setState((s) => {
        if (s.user) s.user.pinHash = hashPin(pin);
        s.session = { token: uid("tok_"), device: "This browser" };
      });
    },
    async submitKyc({ idNumber }) {
      await wait(900);
      if (!/^\d{11}$/.test(idNumber.replace(/\s/g, ""))) throw new ServiceError("BVN/NIN must be 11 digits.", "bad-id");
      let tier = 1;
      setState((s) => { if (s.user) { s.user.kycTier = Math.min(3, s.user.kycTier + 1) as 1 | 2 | 3; tier = s.user.kycTier; } });
      return { tier };
    },
    async verifyPin(pin) { await wait(250); const s = getState(); return !!s.user && s.user.pinHash === hashPin(pin); },
    async changePin(current, next) {
      await wait();
      const s = getState(); requirePin(s, current);
      setState((d) => { if (d.user) d.user.pinHash = hashPin(next); });
    },
  },

  wallets: {
    async simulateDeposit(amountMinor) {
      await wait(700);
      const tx = makeTx({ title: "Deposit — bank transfer", detail: "Virtual account credit (sandbox)", amountMinor, status: "successful", category: "Income", kind: "deposit" });
      setState((s) => { wallet(s, "NGN").balanceMinor += amountMinor; pushTx(s, tx); notify(s, "Money received", `Your wallet was credited. Reference ${tx.reference}.`, `/app/history/${tx.id}`); });
      return tx;
    },
    async cardTopUp(amountMinor, cardLast4) {
      await wait(700);
      const tx = makeTx({ title: "Deposit — debit card", detail: `Card ····${cardLast4} (sandbox)`, amountMinor, status: "successful", category: "Income", kind: "deposit" });
      setState((s) => { wallet(s, "NGN").balanceMinor += amountMinor; pushTx(s, tx); });
      return tx;
    },
  },

  transfers: {
    async resolveRecipient(bank, account) {
      await wait(650);
      if (!/^\d{10}$/.test(account)) throw new ServiceError("Account number must be 10 digits.", "bad-account");
      const known = PEOPLE.find((p) => p.account === account);
      if (known) return { name: known.name };
      const first = ["Adaeze", "Chiamaka", "Emeka", "Funke", "Ibrahim", "Kelechi", "Ngozi", "Segun", "Temi", "Yusuf"];
      const last = ["Okafor", "Adebayo", "Bello", "Eze", "Hassan", "Ibrahim", "Johnson", "Lawal", "Nwosu", "Osei"];
      const n = account.split("").reduce((a, c) => a + Number(c), 0);
      return { name: `${first[n % first.length]} ${last[(n * 7) % last.length]}` };
    },
    fee(amountMinor) { return amountMinor <= 500000 ? 1000 : amountMinor <= 5000000 ? 2500 : 5000; },
    async send({ bank, account, name, amountMinor, note, pin, idempotencyKey }) {
      await wait(800);
      const s = getState(); requirePin(s, pin);
      const feeMinor = this.fee(amountMinor);
      requireFunds(s, "NGN", amountMinor + feeMinor);
      if (amountMinor + feeMinor > s.security.dailyLimitMinor) throw new ServiceError("This is above your daily limit. Raise it in Security centre if this is really you.", "limit");
      const existing = s.transactions.find((t) => t.note === `idem:${idempotencyKey}`);
      if (existing) return existing;
      const tx = makeTx({
        title: `Transfer to ${name}`, detail: `${bank} ····${account.slice(-4)}${note ? " · " + note : ""}`,
        amountMinor: -amountMinor, feeMinor, status: "pending", category: "Transfers", kind: "transfer",
        counterparty: name, note: `idem:${idempotencyKey}`,
      });
      setState((d) => {
        holdAndCreate(d, tx);
        if (!d.beneficiaries.some((b) => b.account === account)) d.beneficiaries.unshift({ name, bank, account });
      });
      settleLater(tx.id, account.endsWith("0000") ? "failed" : "successful");
      return tx;
    },
  },

  bills: {
    async buyAirtime({ network, phone, amountMinor, pin }) {
      await wait(700);
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", amountMinor);
      const tx = makeTx({ title: `${network} airtime`, detail: phone, amountMinor: -amountMinor, status: "pending", category: "Airtime", kind: "airtime" });
      setState((d) => holdAndCreate(d, tx));
      settleLater(tx.id, phone.replace(/\D/g, "").endsWith("0000") ? "failed" : "successful");
      return tx;
    },
    async buyData({ network, phone, planId, pin }) {
      await wait(700);
      const plan = DATA_PLANS.find((p) => p.id === planId)!;
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", plan.priceMinor);
      const tx = makeTx({ title: `${network} data ${plan.label.split(" ")[0]}`, detail: `${plan.label} · ${phone}`, amountMinor: -plan.priceMinor, status: "pending", category: "Airtime", kind: "data" });
      setState((d) => holdAndCreate(d, tx));
      settleLater(tx.id, phone.replace(/\D/g, "").endsWith("0000") ? "failed" : "successful");
      return tx;
    },
    async validateMeter(_disco, meter) {
      await wait(650);
      if (!/^\d{11}$/.test(meter.replace(/\s/g, ""))) throw new ServiceError("Meter number must be 11 digits.", "bad-meter");
      const names = ["Adaeze Okafor", "Babatunde Ojo", "Halima Sule", "Ifeanyi Obi", "Ruth Adeyemi"];
      const n = meter.split("").reduce((a, c) => a + Number(c), 0);
      return { name: names[n % names.length], address: `${(n % 40) + 2} Allen Avenue, Ikeja, Lagos` };
    },
    async buyElectricity({ disco, meter, name, amountMinor, pin }) {
      await wait(900);
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", amountMinor);
      const failed = meter.replace(/\s/g, "").endsWith("0000");
      const token = Array.from({ length: 5 }, () => String(Math.floor(1000 + Math.random() * 9000))).join(" ");
      const tx = makeTx({
        title: disco, detail: `Prepaid token · Meter ${meter} · ${name}`, amountMinor: -amountMinor,
        status: "pending", category: "Bills", kind: "electricity", token: failed ? undefined : token,
      });
      setState((d) => holdAndCreate(d, tx));
      settleLater(tx.id, failed ? "failed" : "successful", `Auto-refund — ${disco}`);
      return tx;
    },
    async validateSmartcard(_provider, smartcard) {
      await wait(650);
      if (!/^\d{10}$/.test(smartcard.replace(/\s/g, ""))) throw new ServiceError("Smartcard number must be 10 digits.", "bad-card");
      return { name: "Adaeze Okafor" };
    },
    async buyCable({ provider, smartcard, name, packageLabel, pin }) {
      await wait(800);
      const { CABLE_PROVIDERS } = await import("../domain");
      const pkg = CABLE_PROVIDERS.find((p) => p.name === provider)!.packages.find((p) => p.label === packageLabel)!;
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", pkg.priceMinor);
      const tx = makeTx({ title: `${provider} ${packageLabel}`, detail: `Smartcard ${smartcard} · ${name}`, amountMinor: -pkg.priceMinor, status: "pending", category: "Bills", kind: "cable" });
      setState((d) => holdAndCreate(d, tx));
      settleLater(tx.id, smartcard.replace(/\s/g, "").endsWith("0000") ? "failed" : "successful", `Auto-refund — ${provider}`);
      return tx;
    },
  },

  fx: {
    rate: () => FX_RATE,
    async quote(from, to, fromMinor) {
      await wait(400);
      const feeMinor = from === "NGN" ? Math.round(fromMinor * 0.004) : Math.round(fromMinor * 0.004);
      const net = fromMinor - feeMinor;
      const toMinor = from === "NGN" ? Math.floor((net / 100 / FX_RATE) * 100) : Math.floor((net / 100) * FX_RATE * 100);
      const q: Quote = { id: uid("q_"), from, to, fromMinor, toMinor, rate: FX_RATE, feeMinor, expiresAt: Date.now() + 45000 };
      quotes.set(q.id, q);
      return q;
    },
    async convert(quoteId, pin) {
      await wait(700);
      const q = quotes.get(quoteId);
      if (!q) throw new ServiceError("That quote is gone. Get a fresh rate.", "no-quote");
      if (Date.now() > q.expiresAt) throw new ServiceError("That quote expired. Rates move — get a fresh one and check before you confirm.", "quote-expired");
      const s = getState(); requirePin(s, pin); requireFunds(s, q.from, q.fromMinor);
      const tx = makeTx({
        title: `Converted ${q.from} → ${q.to}`, detail: `Rate ₦${q.rate.toLocaleString()}/$ · fee included`,
        amountMinor: -q.fromMinor, currency: q.from, feeMinor: q.feeMinor, status: "successful", category: "FX", kind: "convert",
      });
      setState((d) => {
        wallet(d, q.from).balanceMinor -= q.fromMinor;
        wallet(d, q.to).balanceMinor += q.toMinor;
        pushTx(d, tx);
        notify(d, "Conversion complete", `Your ${q.to} wallet was credited. Reference ${tx.reference}.`, `/app/history/${tx.id}`);
      });
      quotes.delete(quoteId);
      return tx;
    },
  },

  cards: {
    async create({ label, purpose, variant, monthlyLimitMinor, fundMinor, pin }) {
      await wait(900);
      const s = getState(); requirePin(s, pin); requireFunds(s, "USD", fundMinor);
      const id = uid("card_");
      setState((d) => {
        wallet(d, "USD").balanceMinor -= fundMinor;
        d.cards.unshift({ id, label, purpose, balanceMinor: fundMinor, last4: String(Math.floor(1000 + Math.random() * 9000)), variant, monthlyLimitMinor, frozen: false, onlinePayments: true, atmWithdrawals: false, createdAt: new Date().toISOString() });
        pushTx(d, makeTx({ title: `Card created — ${label}`, detail: purpose, amountMinor: -fundMinor, currency: "USD", status: "successful", category: "Cards", kind: "card-create" }));
      });
      return id;
    },
    async setFrozen(cardId, frozen) {
      await wait(400);
      setState((d) => { const c = d.cards.find((x) => x.id === cardId); if (c) c.frozen = frozen; });
    },
    async fund(cardId, amountMinor, pin) {
      await wait(600);
      const s = getState(); requirePin(s, pin); requireFunds(s, "USD", amountMinor);
      setState((d) => {
        const c = d.cards.find((x) => x.id === cardId)!;
        wallet(d, "USD").balanceMinor -= amountMinor; c.balanceMinor += amountMinor;
        pushTx(d, makeTx({ title: `Funded ${c.label} card`, detail: `····${c.last4}`, amountMinor: -amountMinor, currency: "USD", status: "successful", category: "Cards", kind: "card-fund" }));
      });
    },
    async withdraw(cardId, amountMinor, pin) {
      await wait(600);
      const s = getState(); requirePin(s, pin);
      const card = s.cards.find((x) => x.id === cardId)!;
      if (card.balanceMinor < amountMinor) throw new ServiceError("That is more than the card holds.", "insufficient");
      setState((d) => {
        const c = d.cards.find((x) => x.id === cardId)!;
        c.balanceMinor -= amountMinor; wallet(d, "USD").balanceMinor += amountMinor;
        pushTx(d, makeTx({ title: `Withdrew from ${c.label} card`, detail: `····${c.last4}`, amountMinor, currency: "USD", status: "successful", category: "Cards", kind: "card-withdraw" }));
      });
    },
    async updateSettings(cardId, patch) {
      await wait(400);
      setState((d) => { const c = d.cards.find((x) => x.id === cardId); if (c) Object.assign(c, patch); });
    },
    async setSubscriptionStatus(id, status) {
      await wait(350);
      setState((d) => { const sub = d.subscriptions.find((x) => x.id === id); if (sub) sub.status = status; });
    },
    async setSubscriptionReminder(id, remind) {
      await wait(250);
      setState((d) => { const sub = d.subscriptions.find((x) => x.id === id); if (sub) sub.remind = remind; });
    },
  },

  giftCards: {
    async buy({ brand, faceMinor, pin }) {
      await wait(900);
      const b = GIFT_BRANDS.find((x) => x.name === brand)!;
      const costMinor = Math.round((faceMinor / 100) * b.rate * 100);
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", costMinor);
      const id = uid("gc_");
      const code = [0, 1, 2, 3].map(() => Math.random().toString(36).slice(2, 6).toUpperCase()).join("-");
      setState((d) => {
        wallet(d, "NGN").balanceMinor -= costMinor;
        d.giftCards.unshift({ id, brand, country: b.country, faceMinor, code, status: "active", boughtAt: new Date().toISOString() });
        d.usedGiftCodes.push(code);
        pushTx(d, makeTx({ title: `${brand} gift card`, detail: `$${faceMinor / 100} · ${b.country} · rate ₦${b.rate}/$`, amountMinor: -costMinor, status: "successful", category: "Gift cards", kind: "gift-buy" }));
      });
      return id;
    },
    async reveal(id, pin) {
      await wait(400);
      const s = getState(); requirePin(s, pin);
      const card = s.giftCards.find((g) => g.id === id);
      if (!card) throw new ServiceError("Gift card not found.", "not-found");
      return card.code;
    },
    async markRedeemed(id) {
      await wait(300);
      setState((d) => { const g = d.giftCards.find((x) => x.id === id); if (g) g.status = "redeemed"; });
    },
    async sellQuote(brand, faceMinor) {
      await wait(400);
      const b = GIFT_BRANDS.find((x) => x.name === brand)!;
      const rate = Math.round(b.rate * 0.92);
      return { rate, payoutMinor: Math.round((faceMinor / 100) * rate * 100), expiresAt: Date.now() + 120000 };
    },
    async sell({ brand, faceMinor, code, rate, pin }) {
      await wait(900);
      const s = getState(); requirePin(s, pin);
      const clean = code.trim().toUpperCase();
      if (s.usedGiftCodes.includes(clean))
        throw new ServiceError("This code has already been submitted. Duplicate codes are rejected to protect buyers and sellers.", "duplicate-code");
      const b = GIFT_BRANDS.find((x) => x.name === brand)!;
      const id = uid("tr_");
      const rejected = clean.includes("BAD");
      const payoutMinor = Math.round((faceMinor / 100) * rate * 100);
      setState((d) => {
        d.usedGiftCodes.push(clean);
        d.trades.unshift({ id, brand, country: b.country, faceMinor, rate, payoutMinor, codeLast4: clean.slice(-4), status: "in-review", reference: "LN7-TRD-" + Math.floor(1000 + Math.random() * 9000), createdAt: new Date().toISOString() });
      });
      setTimeout(() => {
        setState((d) => {
          const trade = d.trades.find((t) => t.id === id);
          if (!trade || trade.status !== "in-review") return;
          if (rejected) {
            trade.status = "rejected";
            trade.reason = "The code could not be verified with the issuer. Check the code and region, then try again.";
            notify(d, "Gift card trade rejected", trade.reason, `/app/gift-cards/trades/${id}`);
          } else {
            trade.status = "paid";
            wallet(d, "NGN").balanceMinor += trade.payoutMinor;
            pushTx(d, makeTx({ title: `Sold ${trade.brand} gift card`, detail: `$${trade.faceMinor / 100} at ₦${trade.rate}/$ · ${trade.reference}`, amountMinor: trade.payoutMinor, status: "successful", category: "Gift cards", kind: "gift-sell" }));
            notify(d, "Gift card sold", `Your payout is in your naira wallet. Reference ${trade.reference}.`, `/app/gift-cards/trades/${id}`);
          }
        });
      }, 5000);
      return id;
    },
  },

  esim: {
    async checkCompatibility(device) {
      await wait(600);
      const ok = !/iphone (x|8|7|6)|galaxy s9|pixel 2/i.test(device);
      return ok
        ? { compatible: true, reason: `${device} supports eSIM. Make sure it is carrier-unlocked before you travel.` }
        : { compatible: false, reason: `${device} does not support eSIM. You would need a physical SIM or a newer phone.` };
    },
    async buy({ country, planLabel, pin }) {
      await wait(900);
      const dest = ESIM_DESTINATIONS.find((d) => d.country === country)!;
      const plan = dest.plans.find((p) => p.label === planLabel)!;
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", plan.priceMinor);
      const id = uid("es_");
      setState((d) => {
        wallet(d, "NGN").balanceMinor -= plan.priceMinor;
        d.esims.unshift({ id, country, plan: planLabel, dataTotalMb: plan.dataMb, dataUsedMb: 0, status: "ready", activationCode: `LPA:1$lune7.example$${dest.code}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`, expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString() });
        pushTx(d, makeTx({ title: `eSIM — ${country}`, detail: planLabel, amountMinor: -plan.priceMinor, status: "successful", category: "eSIM", kind: "esim" }));
      });
      return id;
    },
    async activate(id) {
      await wait(500);
      setState((d) => { const e = d.esims.find((x) => x.id === id); if (e) { e.status = "active"; e.dataUsedMb = Math.min(e.dataTotalMb, e.dataUsedMb + 120); } });
    },
  },

  pockets: {
    async create({ name, goalMinor, currency, autoSave }) {
      await wait(500);
      const id = uid("pk_");
      setState((d) => d.pockets.unshift({ id, name, savedMinor: 0, goalMinor, currency, autoSave, autoPaused: false }));
      return id;
    },
    async add(id, amountMinor, pin) {
      await wait(600);
      const s = getState(); requirePin(s, pin);
      const pocket = s.pockets.find((p) => p.id === id)!;
      requireFunds(s, pocket.currency, amountMinor);
      setState((d) => {
        const p = d.pockets.find((x) => x.id === id)!;
        wallet(d, p.currency).balanceMinor -= amountMinor; p.savedMinor += amountMinor;
        pushTx(d, makeTx({ title: `Pocket top-up — ${p.name}`, detail: "No interest — pockets simply keep money aside", amountMinor: -amountMinor, currency: p.currency, status: "successful", category: "Savings", kind: "pocket" }));
      });
    },
    async withdraw(id, amountMinor, pin) {
      await wait(600);
      const s = getState(); requirePin(s, pin);
      const pocket = s.pockets.find((p) => p.id === id)!;
      if (pocket.savedMinor < amountMinor) throw new ServiceError("That is more than this pocket holds.", "insufficient");
      setState((d) => {
        const p = d.pockets.find((x) => x.id === id)!;
        p.savedMinor -= amountMinor; wallet(d, p.currency).balanceMinor += amountMinor;
        pushTx(d, makeTx({ title: `Pocket withdrawal — ${p.name}`, detail: "Back to your wallet, no penalty", amountMinor, currency: p.currency, status: "successful", category: "Savings", kind: "pocket" }));
      });
    },
    async setAutoPaused(id, paused) {
      await wait(300);
      setState((d) => { const p = d.pockets.find((x) => x.id === id); if (p) p.autoPaused = paused; });
    },
  },

  splits: {
    async create({ title, totalMinor, members }) {
      await wait(600);
      const id = uid("sp_");
      setState((d) => d.splits.unshift({ id, title, totalMinor, createdAt: new Date().toISOString(), status: "collecting", members: members.map((m) => ({ ...m, paid: false })) }));
      return id;
    },
    async remind(id, memberName) {
      await wait(400);
      setState((d) => notify(d, "Reminder sent", `We nudged ${memberName} about their share.`, `/app/splits/${id}`));
    },
    async markPaid(id, memberName) {
      await wait(600);
      setState((d) => {
        const split = d.splits.find((x) => x.id === id)!;
        const member = split.members.find((m) => m.name === memberName)!;
        if (member.paid) return;
        member.paid = true;
        const share = Math.round(split.totalMinor / (split.members.length + 1));
        wallet(d, "NGN").balanceMinor += share;
        pushTx(d, makeTx({ title: `Split share — ${memberName}`, detail: split.title, amountMinor: share, status: "successful", category: "Income", kind: "split" }));
        if (split.members.every((m) => m.paid)) { split.status = "settled"; notify(d, "Split settled", `Everyone has paid for “${split.title}”.`, `/app/splits/${id}`); }
      });
    },
  },

  shop: {
    async checkout({ productId, address, pin }) {
      await wait(900);
      const product = GADGETS.find((g) => g.id === productId)!;
      const s = getState(); requirePin(s, pin); requireFunds(s, "NGN", product.priceMinor);
      const id = uid("od_");
      setState((d) => {
        wallet(d, "NGN").balanceMinor -= product.priceMinor;
        d.orders.unshift({ id, productId, productName: product.name, priceMinor: product.priceMinor, status: "confirmed", address, reference: "LN7-ORD-" + Math.floor(1000 + Math.random() * 9000), createdAt: new Date().toISOString() });
        pushTx(d, makeTx({ title: `Gadget order — ${product.name}`, detail: "Delivery in 2–4 working days", amountMinor: -product.priceMinor, status: "successful", category: "Gadgets", kind: "order" }));
      });
      return id;
    },
    async advanceOrder(id) {
      await wait(500);
      const flow = ["confirmed", "packed", "in-transit", "delivered"] as const;
      setState((d) => {
        const o = d.orders.find((x) => x.id === id);
        if (!o) return;
        const i = flow.indexOf(o.status as typeof flow[number]);
        if (i >= 0 && i < flow.length - 1) o.status = flow[i + 1];
        if (o.status === "delivered") notify(d, "Order delivered", `${o.productName} has been delivered. Enjoy!`, `/app/shop/orders/${id}`);
      });
    },
    async cancelOrder(id) {
      await wait(600);
      setState((d) => {
        const o = d.orders.find((x) => x.id === id);
        if (!o || o.status === "delivered" || o.status === "cancelled") return;
        o.status = "cancelled";
        wallet(d, "NGN").balanceMinor += o.priceMinor;
        pushTx(d, makeTx({ title: `Refund — ${o.productName}`, detail: "Order cancelled before delivery", amountMinor: o.priceMinor, status: "reversed", category: "Refunds", kind: "refund" }));
      });
    },
  },

  account: {
    async updateProfile(patch) {
      await wait(450);
      setState((d) => { if (d.user) { Object.assign(d.user, patch); if (patch.fullName) d.user.firstName = patch.fullName.split(" ")[0]; } });
    },
    async setSecurity(patch) {
      await wait(350);
      setState((d) => Object.assign(d.security, patch));
    },
    async revokeSession(id) {
      await wait(400);
      setState((d) => { d.sessions = d.sessions.filter((x) => x.id !== id); });
    },
    async markNotificationRead(id) { setState((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }); },
    async markAllNotificationsRead() { setState((d) => d.notifications.forEach((n) => { n.read = true; })); },
    async setBudget(category, limitMinor) {
      await wait(350);
      setState((d) => {
        const b = d.budgets.find((x) => x.category === category);
        if (b) b.limitMinor = limitMinor; else d.budgets.push({ category, limitMinor });
      });
    },
    async setTxCategory(txId, category) {
      await wait(250);
      setState((d) => { const t = d.transactions.find((x) => x.id === txId); if (t) t.category = category; });
    },
    async addRateAlert(input) {
      await wait(350);
      setState((d) => d.rateAlerts.unshift({ id: uid("ra_"), pair: "USD/NGN", active: true, ...input }));
    },
    async toggleRateAlert(id) { await wait(250); setState((d) => { const a = d.rateAlerts.find((x) => x.id === id); if (a) a.active = !a.active; }); },
    async deleteRateAlert(id) { await wait(250); setState((d) => { d.rateAlerts = d.rateAlerts.filter((x) => x.id !== id); }); },
    async redeemRewards(pin) {
      await wait(600);
      const s = getState(); requirePin(s, pin);
      if (s.rewardsPoints < 1000) throw new ServiceError("You need at least 1,000 points to redeem (₦10 per 100 points).", "points");
      const amountMinor = Math.floor(s.rewardsPoints / 100) * 1000;
      const tx = makeTx({ title: "Rewards redeemed", detail: `${s.rewardsPoints.toLocaleString()} points`, amountMinor, status: "successful", category: "Rewards", kind: "rewards" });
      setState((d) => { d.rewardsPoints = 0; wallet(d, "NGN").balanceMinor += amountMinor; pushTx(d, tx); });
      return tx;
    },
    async claimReferral(id) {
      await wait(600);
      const s = getState();
      const ref = s.referrals.find((r) => r.id === id);
      if (!ref || ref.stage !== "kyc-done") throw new ServiceError("This reward unlocks after your friend finishes KYC and makes a first transaction.", "locked");
      setState((d) => {
        const r = d.referrals.find((x) => x.id === id)!;
        r.stage = "rewarded";
        wallet(d, "NGN").balanceMinor += r.rewardMinor;
        pushTx(d, makeTx({ title: "Referral reward", detail: `${r.name} completed KYC + first transaction`, amountMinor: r.rewardMinor, status: "successful", category: "Rewards", kind: "referral" }));
      });
    },
  },
};

export { DEMO_EMAIL, DEMO_OTP, DEMO_PIN, nextRef };
