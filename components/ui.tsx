"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Nav, ScreenId } from "@/lib/types";
import { ngnKobo, signedNgn, usd } from "@/lib/format";
import type { Tx } from "@/lib/data";

/* ---------- Screen chrome ---------- */

export function Screen({
  nav,
  title,
  children,
  hideNav = false,
  dark = false,
}: {
  nav: Nav;
  title?: string;
  children: ReactNode;
  hideNav?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={`screen ${dark ? "screen-dark" : ""}`}>
      {title && (
        <header className="screen-head">
          <button className="icon-btn" onClick={nav.back} aria-label="Back">‹</button>
          <h2>{title}</h2>
          <span className="icon-btn ghost" aria-hidden />
        </header>
      )}
      <div className="screen-body">{children}</div>
      {!hideNav && <BottomNav nav={nav} />}
    </div>
  );
}

const TABS: { id: ScreenId; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "⌂" },
  { id: "bills", label: "Bills", icon: "▦" },
  { id: "cards", label: "Cards", icon: "▭" },
  { id: "history", label: "History", icon: "↺" },
  { id: "profile", label: "Profile", icon: "◉" },
];

export function BottomNav({ nav }: { nav: Nav }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={nav.current === t.id ? "tab active" : "tab"}
          onClick={() => nav.go(t.id)}
        >
          <span aria-hidden>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  );
}

/* ---------- Primitives ---------- */

export function Amount({ value, currency = "NGN", size = 44 }: { value: number; currency?: "NGN" | "USD"; size?: number }) {
  const parts = currency === "NGN" ? ngnKobo(value) : usd(value);
  return (
    <span className="amount" style={{ fontSize: size }}>
      {parts.main}
      <span className="amount-cents">{parts.cents}</span>
    </span>
  );
}

export function PrimaryButton({
  children, onClick, disabled = false,
}: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button className="btn-primary" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Chip({
  children, active = false, onClick,
}: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button className={active ? "chip active" : "chip"} onClick={onClick} aria-pressed={active}>
      {children}
    </button>
  );
}

export function Toggle({ label, sub, initial = false }: { label: string; sub?: string; initial?: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <div className="row-between toggle-row">
      <div>
        <div className="row-title">{label}</div>
        {sub && <div className="row-sub">{sub}</div>}
      </div>
      <button
        className={on ? "toggle on" : "toggle"}
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn(!on)}
      >
        <span className="toggle-knob" aria-hidden>7</span>
      </button>
    </div>
  );
}

export function StatusChip({ status }: { status: Tx["status"] }) {
  return <span className={`status status-${status}`}>{status}</span>;
}

export function TxRow({ tx, onClick }: { tx: Tx; onClick?: () => void }) {
  return (
    <button className="tx-row" onClick={onClick}>
      <span className="tx-icon" aria-hidden>{tx.icon}</span>
      <span className="tx-main">
        <span className="row-title">{tx.title}</span>
        <span className="row-sub">{tx.detail} · {tx.category}</span>
      </span>
      <span className="tx-side">
        <span className={tx.amount >= 0 ? "tx-amt credit" : "tx-amt"}>{signedNgn(tx.amount)}</span>
        <StatusChip status={tx.status} />
      </span>
    </button>
  );
}

export function Field({
  label, value, onChange, placeholder, inputMode, type = "text",
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; inputMode?: "numeric" | "tel" | "email" | "text"; type?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        type={type}
      />
    </label>
  );
}

export function Segmented<T extends string>({
  options, value, onChange,
}: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button key={o} role="tab" aria-selected={value === o}
          className={value === o ? "seg active" : "seg"} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------- Bottom sheet ---------- */

export function Sheet({
  open, title, onClose, children,
}: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label={title}>
      <button className="sheet-scrim" onClick={onClose} aria-label="Close" />
      <div className="sheet">
        <div className="sheet-grab" aria-hidden />
        <div className="row-between">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Keypad + PIN ---------- */

export function Keypad({ onKey }: { onKey: (k: string) => void }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];
  return (
    <div className="keypad">
      {keys.map((k) => (
        <button key={k} onClick={() => onKey(k)} aria-label={k === "⌫" ? "Delete" : k}>{k}</button>
      ))}
    </div>
  );
}

export function PinSheet({
  open, title = "Enter your PIN", onClose, onDone,
}: { open: boolean; title?: string; onClose: () => void; onDone: () => void }) {
  const [pin, setPin] = useState("");
  useEffect(() => { if (open) setPin(""); }, [open ]);
  if (!open) return null;
  const press = (k: string) => {
    if (k === "⌫") return setPin(pin.slice(0, -1));
    if (k === "." || pin.length >= 4) return;
    const next = pin + k;
    setPin(next);
    if (next.length === 4) setTimeout(onDone, 320);
  };
  return (
    <Sheet open={open} title={title} onClose={onClose}>
      <div className="pin-dots" aria-label={`${pin.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < pin.length ? "pin-dot filled" : "pin-dot"} aria-hidden>
            {i < pin.length ? "7" : ""}
          </span>
        ))}
      </div>
      <Keypad onKey={press} />
      <p className="fine-print centre">Prototype — any 4 digits work.</p>
    </Sheet>
  );
}

/* ---------- Slide to confirm (coin thumb) ---------- */

export function SlideToConfirm({
  label, onConfirm, disabled = false,
}: { label: string; onConfirm: () => void; disabled?: boolean }) {
  const [x, setX] = useState(0);
  const [done, setDone] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const maxX = () => (trackRef.current ? trackRef.current.clientWidth - 64 : 240);

  const move = (clientX: number) => {
    if (!dragging.current || disabled || done) return;
    const rect = trackRef.current!.getBoundingClientRect();
    const next = Math.max(0, Math.min(maxX(), clientX - rect.left - 30));
    setX(next);
    if (next > maxX() * 0.86) {
      dragging.current = false;
      setDone(true);
      setX(maxX());
      setTimeout(onConfirm, 300);
    }
  };

  const end = () => {
    dragging.current = false;
    if (!done) setX(0);
  };

  return (
    <div
      ref={trackRef}
      className={`slide-track ${disabled ? "disabled" : ""} ${done ? "done" : ""}`}
      onPointerMove={(e) => move(e.clientX)}
      onPointerUp={end}
      onPointerLeave={end}
    >
      <span className="slide-label">{done ? "Confirmed ✓" : label}</span>
      <button
        className="slide-coin"
        style={{ transform: `translateX(${x}px) rotateY(${x * 1.6}deg)` }}
        aria-label={label}
        disabled={disabled}
        onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled && !done) {
            setDone(true); setX(maxX()); setTimeout(onConfirm, 300);
          }
        }}
      >
        ₦
      </button>
    </div>
  );
}

/* ---------- Receipt / success ---------- */

export function Receipt({
  title, rows, reference, nav, cta = "Done", goTo = "home",
}: {
  title: string;
  rows: [string, string][];
  reference: string;
  nav: Nav;
  cta?: string;
  goTo?: ScreenId;
}) {
  return (
    <div className="receipt pop-in">
      <div className="receipt-badge" aria-hidden>✓</div>
      <h3>{title}</h3>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className="row-between"><dt>{k}</dt><dd>{v}</dd></div>
        ))}
        <div className="row-between"><dt>Support reference</dt><dd className="mono">{reference}</dd></div>
      </dl>
      <PrimaryButton onClick={() => nav.go(goTo)}>{cta}</PrimaryButton>
      <button className="btn-quiet" onClick={() => nav.go("history")}>Share receipt</button>
    </div>
  );
}

export function Mascot({ variant = "crescent", size = 64 }: { variant?: "crescent" | "coin" | "seven"; size?: number }) {
  return (
    <span className={`mascot mascot-${variant}`} style={{ width: size, height: size }} aria-hidden>
      <span className="mascot-eyes"><i /><i /></span>
      <span className="mascot-mouth" />
    </span>
  );
}

export function Timeline({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="timeline">
      {steps.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "now" : ""}>
          <span className="tl-dot" aria-hidden>{i < current ? "✓" : ""}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="chip"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); } catch { /* prototype */ }
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}
