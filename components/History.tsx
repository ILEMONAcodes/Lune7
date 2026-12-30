"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppState } from "./hooks";
import { Amount, Banner, EmptyState, PageHead, StatusPill, TxRow } from "./ui";
import { dateTime, money } from "@/lib/format";
import { CATEGORIES } from "@/lib/domain";
import { services } from "@/lib/services";

const FILTERS = ["All", "pending", "successful", "failed", "reversed"] as const;

export function History() {
  const state = useAppState();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");
  const rows = useMemo(() => state.transactions.filter((t) =>
    (filter === "All" || t.status === filter) &&
    (t.title + t.detail + t.reference + t.category).toLowerCase().includes(query.toLowerCase()),
  ), [state.transactions, filter, query]);

  return (
    <div>
      <PageHead title="History" sub="Every transaction, with its live status and support reference. Tap any row for the full receipt." />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <input className="input" style={{ flex: "1 1 240px", background: "var(--wash)", borderColor: "transparent" }}
          placeholder="Find a payment, reference or category" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search transactions" />
        <div className="chip-row" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={`chip${filter === f ? " active" : ""}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === "All" ? "All" : f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <section className="card" aria-label="Transactions">
        {rows.length === 0
          ? <EmptyState title="Nothing matches" body="No transactions with that status or search yet. Try a different filter — or make your first payment." action={<Link href="/app/send" className="btn btn-sm">Send money</Link>} />
          : rows.map((tx) => <TxRow key={tx.id} tx={tx} />)}
      </section>
    </div>
  );
}

export function TxDetail({ id }: { id: string }) {
  const state = useAppState();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState("");
  const tx = state.transactions.find((t) => t.id === id);

  if (!tx) {
    return (
      <div>
        <PageHead title="Receipt" />
        <EmptyState title="Transaction not found" body="It may belong to a different account, or the link is old." action={<Link href="/app/history" className="btn btn-sm">Back to history</Link>} />
      </div>
    );
  }

  const receiptText = `Lune7 receipt\n${tx.title}\n${money(tx.amountMinor, tx.currency)} · ${tx.status}\nReference: ${tx.reference}\n${dateTime(tx.createdAt)}${tx.token ? `\nToken: ${tx.token}` : ""}`;
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* blocked */ }
  };
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Lune7 receipt", text: receiptText }); } catch { /* dismissed */ }
    } else {
      await copy(receiptText);
      setShared("Receipt copied — paste it anywhere to share.");
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHead title="Receipt" action={<Link href="/app/history" className="btn btn-ghost btn-sm">← History</Link>} />
      <section className="card" aria-label="Transaction receipt">
        <div style={{ textAlign: "center", padding: "10px 0 20px" }}>
          <Amount minor={tx.amountMinor} currency={tx.currency} size={46} />
          <p style={{ fontWeight: 700, marginTop: 10 }}>{tx.title}</p>
          <p style={{ color: "var(--muted)", marginTop: 4 }}>{tx.detail}</p>
          <div style={{ marginTop: 14 }}><StatusPill status={tx.status} /></div>
          {tx.status === "pending" && (
            <Banner>This is with the provider right now. We keep watching it and will notify you the moment it settles — please do not pay again.</Banner>
          )}
          {tx.status === "failed" && <Banner tone="error">This payment failed at the provider. Check your history for the automatic refund.</Banner>}
        </div>

        {tx.token && tx.status === "successful" && (
          <div className="card card-mint" style={{ textAlign: "center", boxShadow: "none", marginBottom: 18 }}>
            <p style={{ color: "var(--muted)", fontWeight: 650, fontSize: 13 }}>ELECTRICITY TOKEN</p>
            <p style={{ fontSize: 26, fontWeight: 800, letterSpacing: "0.06em", fontVariantNumeric: "tabular-nums", margin: "8px 0" }}>{tx.token}</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy(tx.token!)}>{copied ? "Copied ✓" : "Copy token"}</button>
            <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 10 }}>Also sent by SMS and email.</p>
          </div>
        )}

        <div className="kv"><span>Reference</span><span>{tx.reference}</span></div>
        <div className="kv"><span>Date</span><span>{dateTime(tx.createdAt)}</span></div>
        <div className="kv"><span>Amount</span><span>{money(tx.amountMinor, tx.currency)}</span></div>
        {tx.feeMinor > 0 && <div className="kv"><span>Fee</span><span>{money(tx.feeMinor, tx.currency)}</span></div>}
        {tx.counterparty && <div className="kv"><span>Counterparty</span><span>{tx.counterparty}</span></div>}
        <div className="kv">
          <span>Category</span>
          <span>
            <select className="input" style={{ width: "auto", padding: "8px 12px", borderRadius: 999 }} value={tx.category}
              aria-label="Transaction category" onChange={(e) => services.account.setTxCategory(tx.id, e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </span>
        </div>

        <h3 style={{ margin: "24px 0 16px", fontSize: 17 }}>Live status</h3>
        <div className="timeline">
          {tx.timeline.map((t, i) => (
            <div key={i} className={`tl-item${t.done ? " done" : ""}`}>
              <span className="tl-dot" aria-hidden>{t.done ? "✓" : "…"}</span>
              <div><h4>{t.label}</h4><p>{dateTime(t.at)}</p></div>
            </div>
          ))}
        </div>

        {shared && <Banner>{shared}</Banner>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <button type="button" className="btn btn-ghost" onClick={share}>Share receipt</button>
          <button type="button" className="btn btn-outline" onClick={() => copy(tx.reference)}>{copied ? "Copied ✓" : "Copy reference"}</button>
          <a className="btn btn-outline" href={`mailto:support@lune7.example?subject=${encodeURIComponent("Help with " + tx.reference)}`}>
            Get help with this
          </a>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 16, lineHeight: 1.6 }}>
          Quote reference <strong>{tx.reference}</strong> to support — they see this exact timeline.
        </p>
      </section>
    </div>
  );
}

export function Categories() {
  const state = useAppState();
  const totals = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of state.transactions) {
      if (t.currency === "NGN" && t.amountMinor < 0 && t.status === "successful")
        map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amountMinor));
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [state.transactions]);
  const total = totals.reduce((a, [, v]) => a + v, 0) || 1;
  const colours = ["#063f2e", "#0b6b45", "#00a86b", "#16c784", "#7ed3a8", "#b7f04a"];

  return (
    <div>
      <PageHead title="Categories" sub="Where the money went, grouped automatically. Re-categorise any transaction from its receipt."
        action={<Link href="/app/analytics" className="btn btn-ghost btn-sm">Analytics & budgets →</Link>} />
      {totals.length === 0 ? (
        <EmptyState title="No spending yet" body="Once you pay for things, Lune7 groups them here so patterns are easy to spot." />
      ) : (
        <div className="grid grid-2">
          {totals.map(([name, value], i) => (
            <section key={name} className="card" aria-label={`${name} spending`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2 style={{ fontSize: 19 }}>{name}</h2>
                <span style={{ fontWeight: 800, color: "var(--primary)" }}>{Math.round((value / total) * 100)}%</span>
              </div>
              <p style={{ fontSize: 26, fontWeight: 800, margin: "10px 0 14px" }}>{money(value, "NGN")}</p>
              <div className="progress" role="progressbar" aria-valuenow={Math.round((value / total) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${name} share`}>
                <div className="progress-fill" style={{ width: `${(value / total) * 100}%`, background: colours[i % colours.length] }} />
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
