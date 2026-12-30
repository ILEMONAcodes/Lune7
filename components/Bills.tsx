"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAppState } from "./hooks";
import { Banner, Field, PageHead, PinSheet, TxRow } from "./ui";
import { money, ngn, parseAmount } from "@/lib/format";
import { CABLE_PROVIDERS, DATA_PLANS, DISCOS, NETWORKS } from "@/lib/domain";
import { services } from "@/lib/services";

export function BillsHub() {
  const state = useAppState();
  const bills = state.transactions.filter((t) => ["airtime", "data", "electricity", "cable"].includes(t.kind));
  return (
    <div>
      <PageHead title="Bills" sub="Airtime, data, electricity and cable — names verified first, refunds automatic if a provider fails." />
      <div className="grid grid-4">
        <Link href="/app/bills/airtime" className="action-tile mint"><span className="tile-icon">◎</span>Airtime & data<small>All networks, instant</small></Link>
        <Link href="/app/bills/electricity" className="action-tile lime"><span className="tile-icon">⚡</span>Electricity<small>Prepaid token in the app + SMS</small></Link>
        <Link href="/app/bills/cable" className="action-tile"><span className="tile-icon">▣</span>Cable TV<small>DStv, GOtv, StarTimes</small></Link>
        <Link href="/app/subscriptions" className="action-tile"><span className="tile-icon">↻</span>Subscriptions<small>Renewal reminders 3 days early</small></Link>
      </div>
      <section className="card" style={{ marginTop: 20 }} aria-label="Recent bills">
        <div className="section-title" style={{ marginTop: 0 }}><h2>Recent bills</h2><Link href="/app/history">See all →</Link></div>
        {bills.length === 0
          ? <p style={{ color: "var(--muted)" }}>No bill payments yet — your first one will show its live status here.</p>
          : bills.slice(0, 6).map((tx) => <TxRow key={tx.id} tx={tx} />)}
      </section>
    </div>
  );
}

export function Airtime() {
  const state = useAppState();
  const router = useRouter();
  const [tab, setTab] = useState<"airtime" | "data">("airtime");
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState(state.user?.phone.replace("+234 ", "0") ?? "");
  const [amount, setAmount] = useState("");
  const [planId, setPlanId] = useState(DATA_PLANS[2].id);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const amountMinor = tab === "airtime" ? parseAmount(amount) : DATA_PLANS.find((p) => p.id === planId)!.priceMinor;
  const phoneOk = /^0[789][01]\d{8}$/.test(phone.replace(/[\s-]/g, ""));

  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const tx = tab === "airtime"
        ? await services.bills.buyAirtime({ network, phone, amountMinor, pin })
        : await services.bills.buyData({ network, phone, planId, pin });
      router.push(`/app/history/${tx.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Airtime & data" sub="Face value, no markup. Failed orders refund automatically." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <div className="segmented" role="tablist" aria-label="Airtime or data" style={{ marginBottom: 20 }}>
          {(["airtime", "data"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`seg${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
              {t === "airtime" ? "Airtime" : "Data"}
            </button>
          ))}
        </div>
        <Field label="Network">
          <div className="chip-row">
            {NETWORKS.map((n) => <button key={n} type="button" className={`chip${network === n ? " active" : ""}`} onClick={() => setNetwork(n)} aria-pressed={network === n}>{n}</button>)}
          </div>
        </Field>
        <Field label="Phone number" hint="Numbers ending 0000 simulate a provider failure + auto-refund in this preview.">
          <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 555 0142" />
        </Field>
        {tab === "airtime" ? (
          <>
            <Field label="Amount"><input className="input input-amount" inputMode="decimal" placeholder="₦0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Airtime amount" /></Field>
            <div className="chip-row" style={{ marginBottom: 16 }}>
              {[200, 500, 1000, 2000, 5000].map((v) => <button key={v} type="button" className="chip" onClick={() => setAmount(String(v))}>{ngn(v * 100)}</button>)}
            </div>
          </>
        ) : (
          <Field label="Data plan">
            <div className="grid grid-keep-2">
              {DATA_PLANS.map((p) => (
                <button key={p.id} type="button" className="action-tile" aria-pressed={planId === p.id}
                  style={planId === p.id ? { outline: "3px solid var(--vivid)" } : undefined} onClick={() => setPlanId(p.id)}>
                  {p.label}<small>{money(p.priceMinor, "NGN")}</small>
                </button>
              ))}
            </div>
          </Field>
        )}
        <button type="button" className="btn btn-block" disabled={!phoneOk || amountMinor < 5000} onClick={() => setPinOpen(true)}>
          {!phoneOk ? "Enter a valid phone number" : amountMinor < 5000 ? "Minimum ₦50" : `Buy ${tab} · ${money(amountMinor, "NGN")}`}
        </button>
      </section>
      <PinSheet open={pinOpen} sub={`${network} ${tab} for ${phone} — ${money(amountMinor, "NGN")}, no fee.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function Electricity() {
  const router = useRouter();
  const [disco, setDisco] = useState(DISCOS[0]);
  const [meter, setMeter] = useState("");
  const [verified, setVerified] = useState<{ name: string; address: string } | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const amountMinor = parseAmount(amount);

  const validate = async () => {
    setBusy(true); setError("");
    try { setVerified(await services.bills.validateMeter(disco, meter)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not verify that meter."); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const tx = await services.bills.buyElectricity({ disco, meter, name: verified!.name, amountMinor, pin });
      router.push(`/app/history/${tx.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Electricity" sub="We verify the meter name and address before you pay. Your token appears on the receipt and by SMS/email." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <Field label="Distribution company">
          <select className="input" value={disco} onChange={(e) => { setDisco(e.target.value); setVerified(null); }}>
            {DISCOS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Meter number" hint="11 digits. Meters ending 0000 simulate a provider failure + auto-refund in this preview.">
          <input className="input" inputMode="numeric" maxLength={11} value={meter}
            onChange={(e) => { setMeter(e.target.value.replace(/\D/g, "")); setVerified(null); }} placeholder="04512367890" />
        </Field>
        {!verified ? (
          <button type="button" className="btn btn-block" disabled={busy || meter.length !== 11} onClick={validate}>
            {busy ? "Verifying meter…" : meter.length === 11 ? "Verify meter name →" : "Enter an 11-digit meter number"}
          </button>
        ) : (
          <>
            <Banner tone="lime">✓ {verified.name} · {verified.address}</Banner>
            <Field label="Amount"><input className="input input-amount" inputMode="decimal" placeholder="₦0" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Electricity amount" /></Field>
            <div className="chip-row" style={{ marginBottom: 16 }}>
              {[2000, 5000, 10000, 15000, 20000].map((v) => <button key={v} type="button" className="chip" onClick={() => setAmount(String(v))}>{ngn(v * 100)}</button>)}
            </div>
            <button type="button" className="btn btn-block" disabled={amountMinor < 100000} onClick={() => setPinOpen(true)}>
              {amountMinor < 100000 ? "Minimum ₦1,000" : `Buy token · ${money(amountMinor, "NGN")} · no fee`}
            </button>
          </>
        )}
      </section>
      <PinSheet open={pinOpen} sub={verified ? `${disco} token for ${verified.name} — ${money(amountMinor, "NGN")}.` : undefined}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}

export function Cable() {
  const router = useRouter();
  const [provider, setProvider] = useState(CABLE_PROVIDERS[0].name);
  const [smartcard, setSmartcard] = useState("");
  const [verified, setVerified] = useState<string | null>(null);
  const [pkg, setPkg] = useState(CABLE_PROVIDERS[0].packages[2].label);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const packages = CABLE_PROVIDERS.find((p) => p.name === provider)!.packages;
  const selected = packages.find((p) => p.label === pkg) ?? packages[0];

  const validate = async () => {
    setBusy(true); setError("");
    try { const r = await services.bills.validateSmartcard(provider, smartcard); setVerified(r.name); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not verify that smartcard."); }
    finally { setBusy(false); }
  };
  const confirm = async (pin: string) => {
    setBusy(true); setError("");
    try {
      const tx = await services.bills.buyCable({ provider, smartcard, name: verified!, packageLabel: selected.label, pin });
      router.push(`/app/history/${tx.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Purchase failed."); setPinOpen(false); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Cable TV" sub="Smartcard name verified first. If the provider confirms failure, you are refunded automatically." />
      {error && <Banner tone="error">{error}</Banner>}
      <section className="card">
        <Field label="Provider">
          <div className="chip-row">
            {CABLE_PROVIDERS.map((p) => (
              <button key={p.name} type="button" className={`chip${provider === p.name ? " active" : ""}`} aria-pressed={provider === p.name}
                onClick={() => { setProvider(p.name); setPkg(p.packages[0].label); setVerified(null); }}>{p.name}</button>
            ))}
          </div>
        </Field>
        <Field label="Smartcard / IUC number" hint="10 digits. Numbers ending 0000 simulate a provider failure + auto-refund in this preview.">
          <input className="input" inputMode="numeric" maxLength={10} value={smartcard}
            onChange={(e) => { setSmartcard(e.target.value.replace(/\D/g, "")); setVerified(null); }} placeholder="7012345678" />
        </Field>
        {!verified ? (
          <button type="button" className="btn btn-block" disabled={busy || smartcard.length !== 10} onClick={validate}>
            {busy ? "Verifying…" : smartcard.length === 10 ? "Verify smartcard name →" : "Enter a 10-digit smartcard number"}
          </button>
        ) : (
          <>
            <Banner tone="lime">✓ {verified} · {provider} smartcard ····{smartcard.slice(-4)}</Banner>
            <Field label="Package">
              <div className="grid grid-keep-2">
                {packages.map((p) => (
                  <button key={p.label} type="button" className="action-tile" aria-pressed={pkg === p.label}
                    style={pkg === p.label ? { outline: "3px solid var(--vivid)" } : undefined} onClick={() => setPkg(p.label)}>
                    {p.label}<small>{money(p.priceMinor, "NGN")} / month</small>
                  </button>
                ))}
              </div>
            </Field>
            <button type="button" className="btn btn-block" onClick={() => setPinOpen(true)}>
              Pay {money(selected.priceMinor, "NGN")} · no fee
            </button>
          </>
        )}
      </section>
      <PinSheet open={pinOpen} sub={`${provider} ${selected.label} for ${verified ?? ""} — ${money(selected.priceMinor, "NGN")}.`}
        busy={busy} error={error} onClose={() => setPinOpen(false)} onSubmit={confirm} />
    </div>
  );
}
