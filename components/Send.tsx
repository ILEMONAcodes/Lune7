"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppState } from "./hooks";
import { Banner, Field, PageHead, PinSheet, SlideToConfirm } from "./ui";
import { Mascot, Sticker } from "./Mascot";
import { money, ngn, parseAmount } from "@/lib/format";
import { BANKS, PEOPLE } from "@/lib/domain";
import { services } from "@/lib/services";

type Step = "recipient" | "amount" | "review";

/** Pastel fills for the oversized people-row avatars (deep text on every one). */
const AVATAR_FILLS = ["var(--pastel-1)", "var(--pastel-3)", "var(--pastel-gold)", "var(--pastel-2)", "var(--lime)", "var(--gold)"];

export function Send() {
  const state = useAppState();
  const router = useRouter();
  const [step, setStep] = useState<Step>("recipient");
  const [bank, setBank] = useState("GTBank");
  const [account, setAccount] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const idempotencyKey = useMemo(() => Math.random().toString(36).slice(2) + Date.now().toString(36), []);

  const amountMinor = parseAmount(amount);
  const feeMinor = services.transfers.fee(amountMinor);
  const ngnWallet = state.wallets.find((w) => w.currency === "NGN")!;
  const available = ngnWallet.balanceMinor - ngnWallet.heldMinor;

  const resolve = async (b = bank, a = account) => {
    setBusy(true); setError("");
    try {
      const r = await services.transfers.resolveRecipient(b, a);
      setName(r.name);
      setStep("amount");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not verify that account."); }
    finally { setBusy(false); }
  };

  const pickPerson = (p: (typeof PEOPLE)[number]) => {
    setBank(p.bank); setAccount(p.account);
    void resolve(p.bank, p.account);
  };

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const tx = await services.transfers.send({ bank, account, name, amountMinor, note: purpose, pin, idempotencyKey });
      router.push(`/app/history/${tx.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transfer failed.");
      setPinOpen(false);
    } finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <PageHead title="Send money" sub="We verify the recipient's name and show the fee before anything moves." />
      <div className="steps" aria-label="Send progress">
        {(["recipient", "amount", "review"] as Step[]).map((s, i) => (
          <span key={s} className={`step-bar${(["recipient", "amount", "review"].indexOf(step) >= i) ? " done" : ""}`} />
        ))}
      </div>
      {error && <Banner tone="error">{error}</Banner>}

      {step === "recipient" && (
        <section className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
            <Mascot mood="wave" size={72} />
            <div style={{ minWidth: 0 }}>
              <Sticker tone="mint" rotate={-4}>name checked first</Sticker>
              <h2 className="big-name" style={{ marginTop: 8 }}>Who&rsquo;s it for?</h2>
            </div>
          </div>
          <h3 className="sentence-head" style={{ margin: "10px 0 6px" }} aria-live="polite">
            Send <span className="blank">₦…</span> to <span className="blank">who?</span> for <span className="blank">…</span>
          </h3>
          <p style={{ color: "var(--muted)", marginBottom: 14 }}>Tap a recent person, or enter bank details — we will confirm the name on the account.</p>
          <div className="people-row" style={{ marginBottom: 16 }} aria-label="Recent people">
            {PEOPLE.map((p, i) => (
              <button key={p.account} type="button" className="person" onClick={() => pickPerson(p)} disabled={busy}
                aria-label={`Send to ${p.name}, ${p.bank} ending ${p.account.slice(-4)}`}
                style={busy ? { opacity: 0.55 } : undefined}>
                <span className="avatar-big" aria-hidden style={{ background: AVATAR_FILLS[i % AVATAR_FILLS.length] }}>{p.name[0]}</span>
                <span>{p.name.split(" ")[0]}</span>
                <small style={{ color: "var(--muted)", fontWeight: 600 }}>{p.bank} ····{p.account.slice(-4)}</small>
              </button>
            ))}
          </div>
          <p style={{ marginBottom: 14 }}><Sticker tone="gold" rotate={3}>or bank details</Sticker></p>
          <Field label="Bank">
            <select className="input" value={bank} onChange={(e) => setBank(e.target.value)}>
              {BANKS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Account number" hint="10 digits. Tip: accounts ending 0000 simulate a bank failure + auto-refund in this preview.">
            <input className="input" inputMode="numeric" maxLength={10} value={account}
              onChange={(e) => setAccount(e.target.value.replace(/\D/g, ""))} placeholder="0123456789" />
          </Field>
          <button type="button" className="btn btn-block" disabled={busy || account.length !== 10} onClick={() => resolve()}>
            {busy ? "Checking name…" : account.length === 10 ? "Verify recipient name →" : "Enter a 10-digit account number"}
          </button>
        </section>
      )}

      {step === "amount" && (
        <section className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span className="avatar-big" aria-hidden style={{ background: "var(--lime)" }}>{name[0]}</span>
            <div style={{ flex: "1 1 180px", minWidth: 0 }}>
              <p className="big-name">{name}</p>
              <p style={{ color: "var(--muted)", fontWeight: 600, marginTop: 4 }}>{bank} ····{account.slice(-4)}</p>
            </div>
            <Sticker tone="lime" rotate={-4}>✓ name verified</Sticker>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 10 }}>Verified with the receiving bank — this is exactly who gets the money.</p>
          <h2 className="sentence-head" style={{ margin: "18px 0 20px" }} aria-live="polite">
            Send <span className="blank">{amountMinor > 0 ? ngn(amountMinor) : "₦…"}</span> to{" "}
            <span className="blank">{name.split(" ")[0]}</span> for{" "}
            <span className="blank">{purpose ? (purpose.length > 24 ? `${purpose.slice(0, 24)}…` : purpose) : "…"}</span>?
          </h2>
          <Field label="Amount" hint={`Available: ${money(available, "NGN")}`}>
            <input className="input input-amount" inputMode="decimal" placeholder="₦0" value={amount} autoFocus
              onChange={(e) => setAmount(e.target.value)} aria-label="Amount to send" />
          </Field>
          <div className="chip-row" style={{ marginBottom: 16 }}>
            {[5000, 10000, 25000, 50000, 100000].map((v) => (
              <button key={v} type="button" className={`chip${amount === String(v) ? " active" : ""}`} aria-pressed={amount === String(v)}
                style={{ padding: "12px 20px", fontSize: 15.5, minHeight: 48 }} onClick={() => setAmount(String(v))}>{ngn(v * 100)}</button>
            ))}
          </div>
          <Field label="What is it for? (optional)">
            <input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. rent, PS5, thank you" maxLength={60} />
          </Field>
          {amountMinor > 0 && (
            <div className="card card-mint" style={{ border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)", marginBottom: 16 }}>
              <p style={{ marginBottom: 6 }}><Sticker tone="gold" rotate={-3}>fee shown upfront</Sticker></p>
              <div className="kv"><span>Amount</span><span>{money(amountMinor, "NGN")}</span></div>
              <div className="kv"><span>Fee</span><span>{money(feeMinor, "NGN")}</span></div>
              <div className="kv" style={{ fontSize: 17 }}><span>Total leaving your wallet</span><span>{money(amountMinor + feeMinor, "NGN")}</span></div>
            </div>
          )}
          {amountMinor + feeMinor > available && amountMinor > 0 && (
            <Banner tone="error">That is more than your available balance. <Link href="/app/add-money" style={{ fontWeight: 700 }}>Add money →</Link></Banner>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep("recipient")}>← Back</button>
            <button type="button" className="btn" style={{ flex: 1 }} disabled={amountMinor <= 0 || amountMinor + feeMinor > available} onClick={() => setStep("review")}>
              Review transfer →
            </button>
          </div>
        </section>
      )}

      {step === "review" && (
        <section className="card">
          <h2 className="sentence-head" style={{ marginBottom: 18 }} aria-live="polite">
            Send <span className="blank">{ngn(amountMinor)}</span> to <span className="blank">{name.split(" ")[0]}</span>
            {purpose ? <> for <span className="blank">{purpose.length > 24 ? `${purpose.slice(0, 24)}…` : purpose}</span></> : ""}?
          </h2>
          <div className="card card-mint" style={{ border: "2.5px solid var(--outline)", borderRadius: 32, boxShadow: "0 7px 0 rgba(6,63,46,.9)", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
              <Sticker tone="gold" rotate={-4}>one last look</Sticker>
              <Mascot mood="coin" size={62} />
            </div>
            <div className="kv"><span>Recipient</span><span>{name}</span></div>
            <div className="kv"><span>Bank</span><span>{bank} ····{account.slice(-4)}</span></div>
            <div className="kv"><span>Amount</span><span>{money(amountMinor, "NGN")}</span></div>
            <div className="kv"><span>Fee</span><span>{money(feeMinor, "NGN")}</span></div>
            <div className="kv" style={{ fontSize: 18 }}><span>Total</span><span>{money(amountMinor + feeMinor, "NGN")}</span></div>
            <div className="kv"><span>Balance after</span><span>{money(available - amountMinor - feeMinor, "NGN")}</span></div>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6, margin: "16px 0" }}>
            The transfer starts as <strong>pending</strong> and settles when the receiving bank confirms.
            If it fails, the full amount returns automatically — watch the live status on the receipt.
          </p>
          <SlideToConfirm label={`Slide to send ${ngn(amountMinor)}`} busy={busy} onConfirm={() => setPinOpen(true)} />
          <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 12 }} onClick={() => setStep("amount")}>← Change amount</button>
        </section>
      )}

      <PinSheet open={pinOpen} sub={`Sending ${money(amountMinor + feeMinor, "NGN")} (incl. fee) to ${name}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}
