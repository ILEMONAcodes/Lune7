"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Wordmark } from "./Logo";
import { Mascot, Sticker, type MascotMood } from "./Mascot";
import { Banner, Field } from "./ui";
import { IS_MOCK, services } from "@/lib/services";
import { DEMO_EMAIL, DEMO_OTP, DEMO_PIN } from "@/lib/services/mock";
import { useAppState } from "./hooks";

function AuthLayout({ step, mood = "wave", badge, children }: { step?: number; mood?: MascotMood; badge: string; children: ReactNode }) {
  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <Link href="/" aria-label="Lune7 home"><Wordmark size={28} reversed /></Link>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="blob" aria-hidden style={{ width: 300, height: 300, background: "rgba(183,240,74,0.16)", top: -70, left: -90 }} />
          <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
            <Mascot mood={mood} size={148} />
            <span style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start", paddingBottom: 18 }}>
              <Sticker tone="lime" rotate={-4}>Live status ●</Sticker>
              <Sticker tone="gold" rotate={3}>Auto-refund ✓</Sticker>
            </span>
          </div>
          <h2>Money you can trace, from the first naira.</h2>
          <p style={{ marginTop: 18 }}>
            Live status on every transaction, fees before you confirm, and automatic
            refunds when a provider fails. That is the whole promise.
          </p>
        </div>
        <p style={{ fontSize: 13, opacity: 0.85, position: "relative", zIndex: 1 }}>Preview build · demo data only · launching with licensed Nigerian partners</p>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          {step !== undefined && (
            <div className="steps" aria-label={`Step ${step} of 4`}>
              {[1, 2, 3, 4].map((i) => <span key={i} className={`step-bar${i <= step ? " done" : ""}`} />)}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <span aria-hidden style={{ display: "grid", placeItems: "center", width: 78, height: 78, flex: "none", borderRadius: "58% 42% 55% 45% / 48% 56% 44% 52%", background: "var(--pastel-1)", border: "2px solid var(--outline)", boxShadow: "0 4px 0 rgba(6,63,46,.9)" }}>
              <Mascot mood={mood} size={64} />
            </span>
            <Sticker tone={step === 4 ? "gold" : "lime"} rotate={-3}>{badge}</Sticker>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState(IS_MOCK ? DEMO_EMAIL : "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await services.auth.signIn(email, pin); router.push("/app"); }
    catch (err) { setError(err instanceof Error ? err.message : "Sign-in failed."); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout mood="wave" badge="Welcome back ☾">
      <h1>Welcome back</h1>
      <p className="sub">Sign in with your email and transaction PIN.</p>
      {IS_MOCK && <Banner>Demo account is prefilled — PIN is <strong>{DEMO_PIN}</strong>. Or create your own account below.</Banner>}
      <form onSubmit={submit}>
        <Field label="Email address">
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
        </Field>
        <Field label="Transaction PIN">
          <input className="input" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} autoComplete="current-password" placeholder="4 digits" />
        </Field>
        {error && <Banner tone="error">{error}</Banner>}
        <button className="btn btn-block" disabled={busy || pin.length !== 4}>{busy ? "Signing in…" : "Sign in →"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: 20, color: "var(--muted)" }}>
        New to Lune7? <Link href="/sign-up" style={{ fontWeight: 700 }}>Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export function SignUp() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", dateOfBirth: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.fullName.trim().split(/\s+/).length < 2) { setError("Enter your full name as it appears on your ID."); return; }
    if (!/^(\+234|0)[789][01]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) { setError("Enter a valid Nigerian phone number, e.g. 0803 555 0142."); return; }
    setBusy(true); setError("");
    try { await services.auth.startSignup(form); router.push("/otp"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not start sign-up."); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout step={1} mood="wave" badge="Step 1 of 4 · Say hello">
      <h1>Create your account</h1>
      <p className="sub">Phone, email and date of birth first. We verify identity with BVN or NIN after — one verified identity per person, 18+ only.</p>
      <form onSubmit={submit}>
        <Field label="Full name"><input className="input" required value={form.fullName} onChange={set("fullName")} autoComplete="name" placeholder="Adaeze Okafor" /></Field>
        <Field label="Email address"><input className="input" type="email" required value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" /></Field>
        <Field label="Phone number"><input className="input" type="tel" required value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="0803 555 0142" /></Field>
        <Field label="Date of birth" hint="You must be 18 or older.">
          <input className="input" type="date" required value={form.dateOfBirth} onChange={set("dateOfBirth")} />
        </Field>
        {error && <Banner tone="error">{error}</Banner>}
        <button className="btn btn-block" disabled={busy}>{busy ? "Sending code…" : "Send verification code →"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: 20, color: "var(--muted)" }}>
        Already have an account? <Link href="/sign-in" style={{ fontWeight: 700 }}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}

export function Otp() {
  const router = useRouter();
  const state = useAppState();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const change = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    const next = [...digits]; next[i] = d; setDigits(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await services.auth.verifyOtp(digits.join("")); router.push("/pin"); }
    catch (err) { setError(err instanceof Error ? err.message : "That code did not work."); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout step={2} mood="sleep" badge="Step 2 of 4 · One code">
      <h1>Check your phone</h1>
      <p className="sub">
        We sent a 6-digit code{state.pendingSignup ? <> to <strong>{state.pendingSignup.phone}</strong></> : ""}.
        {IS_MOCK && <> In this preview the code is <strong>{DEMO_OTP}</strong>.</>}
      </p>
      <form onSubmit={submit}>
        <div className="otp-row" role="group" aria-label="One-time code">
          {digits.map((d, i) => (
            <input key={i} ref={(el) => { refs.current[i] = el; }} className="otp-input" inputMode="numeric"
              aria-label={`Digit ${i + 1}`} value={d} onChange={(e) => change(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus(); }} />
          ))}
        </div>
        {error && <Banner tone="error">{error}</Banner>}
        {resent && <Banner>A fresh code is on its way{IS_MOCK ? ` — still ${DEMO_OTP} in this preview` : ""}.</Banner>}
        <button className="btn btn-block" style={{ marginTop: 22 }} disabled={busy || digits.some((d) => !d)}>{busy ? "Verifying…" : "Verify →"}</button>
      </form>
      <p style={{ textAlign: "center", marginTop: 18 }}>
        <button type="button" className="chip" onClick={() => setResent(true)}>Resend code</button>
      </p>
    </AuthLayout>
  );
}

export function PinSetup() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pin !== confirm) { setError("The two PINs do not match."); return; }
    if (/^(\d)\1{3}$/.test(pin) || pin === "1234") { setError("That PIN is too easy to guess. Pick something less obvious."); return; }
    setBusy(true); setError("");
    try { await services.auth.setPin(pin); router.push("/kyc"); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not set PIN."); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout step={3} mood="coin" badge="Step 3 of 4 · Keep it secret">
      <h1>Set your transaction PIN</h1>
      <p className="sub">Every money move asks for this PIN. Never share it — Lune7 staff will never ask for it.</p>
      <form onSubmit={submit}>
        <Field label="New 4-digit PIN">
          <input className="input" type="password" inputMode="numeric" maxLength={4} required value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="••••" autoComplete="new-password" />
        </Field>
        <Field label="Confirm PIN">
          <input className="input" type="password" inputMode="numeric" maxLength={4} required value={confirm}
            onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))} placeholder="••••" autoComplete="new-password" />
        </Field>
        {error && <Banner tone="error">{error}</Banner>}
        <button className="btn btn-block" disabled={busy || pin.length !== 4 || confirm.length !== 4}>{busy ? "Saving…" : "Save PIN →"}</button>
      </form>
    </AuthLayout>
  );
}

export function Kyc() {
  const router = useRouter();
  const state = useAppState();
  const [idType, setIdType] = useState<"BVN" | "NIN">("BVN");
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { const r = await services.auth.submitKyc({ idType, idNumber }); setDone(r.tier); }
    catch (err) { setError(err instanceof Error ? err.message : "Verification failed."); }
    finally { setBusy(false); }
  };

  return (
    <AuthLayout step={4} mood="celebrate" badge="Step 4 of 4 · Almost there">
      <h1>Verify your identity</h1>
      <p className="sub">
        BVN or NIN plus a liveness check raises your limits and unlocks cards and
        higher transfers. Your ID number is encrypted and never shown back to you.
      </p>
      <div className="card card-mint" style={{ marginBottom: 20 }}>
        {[
          ["Tier 0", "₦50,000/day · wallet only"],
          ["Tier 1 · BVN or NIN", "₦200,000/day · bills + transfers"],
          ["Tier 2 · + liveness & address", "₦1,000,000/day · dollar cards"],
          ["Tier 3 · + proof of income", "₦5,000,000/day · business features"],
        ].map(([k, v]) => <div key={k} className="kv"><span>{k}</span><span>{v}</span></div>)}
      </div>
      {done !== null ? (
        <>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <Mascot mood="celebrate" size={96} />
            <div style={{ marginTop: 6 }}><Sticker tone="lime" rotate={-3}>Verified ✓ Tier {done}</Sticker></div>
          </div>
          <Banner tone="lime">Verified — you are now Tier {done}. Your limits just went up.</Banner>
          <button className="btn btn-block" onClick={() => router.push("/app")}>Go to my wallet →</button>
        </>
      ) : (
        <form onSubmit={submit}>
          <div className="chip-row" style={{ marginBottom: 16 }} role="group" aria-label="ID type">
            {(["BVN", "NIN"] as const).map((t) => (
              <button key={t} type="button" className={`chip${idType === t ? " active" : ""}`} onClick={() => setIdType(t)} aria-pressed={idType === t}>{t}</button>
            ))}
          </div>
          <Field label={`${idType} number`} hint={IS_MOCK ? "Preview: any 11 digits work." : undefined}>
            <input className="input" inputMode="numeric" maxLength={11} required value={idNumber}
              onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, ""))} placeholder="11 digits" />
          </Field>
          {error && <Banner tone="error">{error}</Banner>}
          <button className="btn btn-block" disabled={busy || idNumber.length !== 11}>{busy ? "Verifying…" : "Verify identity →"}</button>
          <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={() => router.push("/app")}>
            Skip for now{state.user ? ` (Tier ${state.user.kycTier})` : ""}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
