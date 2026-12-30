"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppState } from "./hooks";
import { Amount, Banner, PageHead, TxRow } from "./ui";
import { Mascot, Sticker } from "./Mascot";
import { dateTime, money } from "@/lib/format";
import { CATEGORIES } from "@/lib/domain";
import { services } from "@/lib/services";

const FILTERS = ["All", "pending", "successful", "failed", "reversed"] as const;

/** Empty state with Lune asleep — same copy and actions as before, chunkier object. */
function SleepEmpty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}><Mascot mood="sleep" size={92} /></div>
      <h3>{title}</h3><p>{body}</p>{action}
    </div>
  );
}

function statusTone(status: string): "lime" | "gold" | "mint" | "deep" {
  if (status === "successful") return "lime";
  if (status === "pending") return "gold";
  if (status === "reversed") return "deep";
  return "mint";
}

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
      <PageHead title="History" sub="Every transaction, with its live status and support reference. Tap any row for the full receipt."
        action={<Mascot mood="calm" size={64} />} />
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
          ? <SleepEmpty title="Nothing matches" body="No transactions with that status or search yet. Try a different filter — or make your first payment." action={<Link href="/app/send" className="btn btn-sm">Send money</Link>} />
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
        <SleepEmpty title="Transaction not found" body="It may belong to a different account, or the link is old." action={<Link href="/app/history" className="btn btn-sm">Back to history</Link>} />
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
        <div className="card card-mint" style={{ border: "2.5px solid var(--outline)", borderRadius: 32, boxShadow: "0 7px 0 rgba(6,63,46,.9)", textAlign: "center", padding: "22px 18px", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Mascot mood={tx.status === "successful" ? "celebrate" : tx.status === "pending" ? "calm" : "sleep"} size={88} />
          </div>
          <div style={{ margin: "8px 0 14px" }}>
            <Sticker tone={statusTone(tx.status)} rotate={-4}>{tx.status === "successful" ? "✓ " : ""}{tx.status.replace("-", " ")}</Sticker>
          </div>
          <Amount minor={tx.amountMinor} currency={tx.currency} size={46} />
          <p className="big-name" style={{ marginTop: 12 }}>{tx.title}</p>
          <p style={{ color: "#3E5B4C", fontWeight: 600, marginTop: 6 }}>{tx.detail}</p>
          {tx.status === "pending" && (
            <Banner>This is with the provider right now. We keep watching it and will notify you the moment it settles — please do not pay again.</Banner>
          )}
          {tx.status === "failed" && <Banner tone="error">This payment failed at the provider. Check your history for the automatic refund.</Banner>}
        </div>

        {tx.token && tx.status === "successful" && (
          <div className="card" style={{ background: "var(--pastel-gold)", border: "2.5px solid var(--outline)", borderRadius: 32, boxShadow: "0 7px 0 rgba(6,63,46,.9)", textAlign: "center", marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <Mascot mood="coin" size={62} />
              <Sticker tone="gold" rotate={-4}>⚡ token ready</Sticker>
            </div>
            <p style={{ color: "#5b4a1e", fontWeight: 800, fontSize: 13, letterSpacing: "0.08em", marginTop: 10 }}>ELECTRICITY TOKEN</p>
            <p style={{ fontSize: 28, fontWeight: 850, letterSpacing: "0.06em", fontVariantNumeric: "tabular-nums", margin: "8px 0 12px", overflowWrap: "anywhere" }}>{tx.token}</p>
            <button type="button" className="btn btn-sm" onClick={() => copy(tx.token!)}>{copied ? "Copied ✓" : "Copy token"}</button>
            <p style={{ color: "#5b4a1e", fontWeight: 600, fontSize: 13, marginTop: 12 }}>Also sent by SMS and email.</p>
          </div>
        )}

        <div className="glyph-box" style={{ height: "auto", display: "block", textAlign: "center", padding: "18px 16px", marginBottom: 16 }}>
          <p><Sticker tone="deep" rotate={-3}>support reference</Sticker></p>
          <p style={{ fontSize: 24, fontWeight: 850, letterSpacing: "0.04em", fontVariantNumeric: "tabular-nums", margin: "12px 0", overflowWrap: "anywhere" }}>{tx.reference}</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => copy(tx.reference)}>{copied ? "Copied ✓" : "Copy reference"}</button>
          <p style={{ color: "#3E5B4C", fontWeight: 600, fontSize: 13, marginTop: 12 }}>Quote this to support — they see this exact timeline.</p>
        </div>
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

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", margin: "24px 0 16px" }}>
          <h3 style={{ fontSize: 19 }}>Live status</h3>
          <Sticker tone="mint" rotate={3}>updates itself</Sticker>
        </div>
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
          <a className="btn btn-outline" href={`mailto:support@lune7.example?subject=${encodeURIComponent("Help with " + tx.reference)}`}>
            Get help with this
          </a>
        </div>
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
        <SleepEmpty title="No spending yet" body="Once you pay for things, Lune7 groups them here so patterns are easy to spot." />
      ) : (
        <div className="grid grid-2">
          {totals.map(([name, value], i) => (
            <section key={name} className="card" aria-label={`${name} spending`}
              style={{ background: ["var(--pastel-1)", "var(--pastel-3)", "var(--pastel-gold)", "var(--pastel-2)"][i % 4], border: "2px solid var(--outline)", boxShadow: "0 5px 0 rgba(6,63,46,.9)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <h2 style={{ fontSize: 20 }}>{name}</h2>
                <Sticker tone={i % 3 === 1 ? "gold" : "lime"} rotate={i % 2 ? 4 : -4}>{Math.round((value / total) * 100)}%</Sticker>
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
