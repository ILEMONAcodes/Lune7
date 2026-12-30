"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { moneyParts, signed, timeAgo } from "@/lib/format";
import type { Currency, Transaction, TxStatus } from "@/lib/domain";

export function Amount({ minor, currency = "NGN", size = 40, light = false }: { minor: number; currency?: Currency; size?: number; light?: boolean }) {
  const { main, cents } = moneyParts(minor, currency);
  return (
    <span className="amount" style={{ "--amt": `${size}px`, color: light ? "#fff" : undefined } as CSSProperties}>
      {main}<span className="amount-cents" style={{ color: light ? "#9fd8bb" : undefined }}>{cents}</span>
    </span>
  );
}

export function StatusPill({ status }: { status: TxStatus | string }) {
  return <span className={`status-pill status-${status}`}><span className="status-dot" aria-hidden />{status.replace("-", " ")}</span>;
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <header className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {action}
    </header>
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  );
}

export function Banner({ tone = "mint", children }: { tone?: "mint" | "lime" | "error"; children: ReactNode }) {
  return <div className={`banner banner-${tone}`} role={tone === "error" ? "alert" : undefined}>{children}</div>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-moon" aria-hidden>☾</div>
      <h3>{title}</h3><p>{body}</p>{action}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("button, input, select, [tabindex]")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" aria-hidden />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PinSheet({ open, title = "Enter your PIN", sub, busy, error, onClose, onSubmit }: {
  open: boolean; title?: string; sub?: string; busy?: boolean; error?: string;
  onClose: () => void; onSubmit: (pin: string) => void;
}) {
  const [pin, setPin] = useState("");
  useEffect(() => { if (open) setPin(""); }, [open]);
  const press = (d: string) => {
    if (busy) return;
    if (d === "⌫") { setPin((p) => p.slice(0, -1)); return; }
    const next = (pin + d).slice(0, 4);
    setPin(next);
    if (next.length === 4) setTimeout(() => onSubmit(next), 120);
  };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {sub && <p className="sheet-sub">{sub}</p>}
      <div className="pin-dots" aria-label={`${pin.length} of 4 PIN digits entered`}>
        {[0, 1, 2, 3].map((i) => <span key={i} className={i < pin.length ? "pin-dot filled" : "pin-dot"}>☾</span>)}
      </div>
      {error && <Banner tone="error">{error}</Banner>}
      {busy && <p className="sheet-sub" aria-live="polite">Confirming…</p>}
      <div className="pin-pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((d, i) =>
          d === "" ? <span key={i} /> : (
            <button key={i} type="button" className="pin-key" onClick={() => press(d)} aria-label={d === "⌫" ? "Delete" : `Digit ${d}`}>{d}</button>
          ),
        )}
      </div>
    </Sheet>
  );
}

/** Slide-to-confirm with a flipping coin thumb. Keyboard accessible. */
export function SlideToConfirm({ label, disabled, busy, onConfirm }: { label: string; disabled?: boolean; busy?: boolean; onConfirm: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const done = useRef(false);
  const maxX = () => (trackRef.current ? trackRef.current.clientWidth - 64 : 0);
  const move = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const nx = Math.max(0, Math.min(maxX(), clientX - rect.left - 30));
    setX(nx);
    if (nx > maxX() * 0.92 && !done.current) {
      done.current = true;
      onConfirm();
      setTimeout(() => { setX(0); done.current = false; }, 600);
    }
  };
  return (
    <div ref={trackRef} className={`slide-track${disabled ? " disabled" : ""}`} role="button"
      tabIndex={disabled ? -1 : 0} aria-label={`${label}. Press Enter to confirm.`} aria-disabled={disabled}
      onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !disabled && !busy) { e.preventDefault(); onConfirm(); } }}
      onPointerDown={(e) => { if (!disabled && !busy) { setDragging(true); move(e.clientX); } }}
      onPointerMove={(e) => { if (dragging) move(e.clientX); }}
      onPointerUp={() => { setDragging(false); if (!done.current) setX(0); }}
      onPointerLeave={() => { if (dragging) { setDragging(false); if (!done.current) setX(0); } }}
    >
      <span className="slide-label">{busy ? "Working…" : label}</span>
      <span className="slide-thumb" style={{ transform: `translateX(${x}px) rotateY(${x * 2.2}deg)` }} aria-hidden>₦</span>
    </div>
  );
}

const KIND_ICONS: Record<string, string> = {
  deposit: "↓", transfer: "↗", airtime: "◎", data: "◎", electricity: "⚡", cable: "▣",
  refund: "↩", card: "▭", "card-create": "▭", "card-fund": "▭", "card-withdraw": "▭",
  convert: "⇄", "gift-buy": "▤", "gift-sell": "▤", esim: "◉", pocket: "☾",
  split: "◐", order: "▯", referral: "★", rewards: "★",
};

export function TxRow({ tx }: { tx: Transaction }) {
  return (
    <Link href={`/app/history/${tx.id}`} className="tx-row">
      <span className={`tx-icon${tx.amountMinor > 0 ? " credit" : ""}`} aria-hidden>{KIND_ICONS[tx.kind] ?? "•"}</span>
      <span className="tx-main">
        <span className="tx-title">{tx.title}</span>
        <span className="tx-detail">{tx.detail} · {timeAgo(tx.createdAt)}</span>
      </span>
      <span className="tx-side">
        <span className={`tx-amount${tx.amountMinor > 0 ? " credit" : ""}`}>{signed(tx.amountMinor, tx.currency)}</span>
        <StatusPill status={tx.status} />
      </span>
    </Link>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`toggle${checked ? " on" : ""}`} onClick={() => onChange(!checked)}>
      <span className="toggle-knob">☾</span>
    </button>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          className={value === o.value ? "seg active" : "seg"} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function useCountdown(expiresAt: number | null): number {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!expiresAt) { setLeft(0); return; }
    const tick = () => setLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [expiresAt]);
  return left;
}
