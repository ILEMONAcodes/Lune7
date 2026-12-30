"use client";

import { Mascot } from "./Mascot";
import { Wordmark } from "./Logo";

export type LunePose = "working" | "sprawl" | "presenting" | "rates" | "reach" | "wave" | "peek";

const INK = "#07150f";
const DEEP = "#063f2e";
const PRIMARY = "#0b6b45";
const VIVID = "#00a86b";
const LIME = "#b7f04a";
const CREAM = "#fff6e9";
const AMBER = "#f2a93b";
const GOLD = "#e9c46a";

function FixedFace() {
  return (
    <g aria-hidden="true">
      <circle cx="158" cy="302" r="17" fill="#f4b860" opacity="0.72" />
      <circle cx="266" cy="302" r="15" fill="#f4b860" opacity="0.62" />
      {/* Lune's face never changes: two vertical line eyes + one arc smile. */}
      <path d="M192 238v38M234 238v38" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d="M190 312q24 25 50-2" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
    </g>
  );
}

function LuneHead({ transform = "" }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path
        d="M382 24C292 38 198 94 149 188 108 268 116 358 178 423c52 55 146 70 228 34-69-19-128-64-152-133-24-72-7-159 48-221 27-31 55-55 80-79Z"
        fill={LIME}
        stroke={INK}
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <path
        d="M327 72C258 96 198 151 171 225c-25 69-15 143 30 201-66-43-88-130-61-213C170 121 244 72 327 72Z"
        fill="#d9ff7a"
        opacity="0.72"
      />
      <path d="M382 24c-25 24-53 48-80 79" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <FixedFace />
    </g>
  );
}

function Glove({
  x,
  y,
  scale = 1,
  rotate = 0,
  flip = false,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -scale : scale} ${scale})`}>
      <path
        d="M-39 34C-62 12-59-35-31-50c9-23 48-25 62-3 29 8 35 55 13 83-20 27-68 29-83 4Z"
        fill={CREAM}
        stroke={INK}
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path d="M-43-7c-24-15-45 4-36 25 7 17 31 18 47 4" fill={CREAM} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M-13-48v35M16-47v34" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.72" />
      <path d="M-34 38q36 17 72-2" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
    </g>
  );
}

function Arm({ d, glove }: { d: string; glove: React.ReactNode }) {
  return (
    <g aria-hidden="true">
      <path d={d} fill="none" stroke={INK} strokeWidth="72" strokeLinecap="round" />
      <path d={d} fill="none" stroke={DEEP} strokeWidth="56" strokeLinecap="round" />
      <path d={d} fill="none" stroke={PRIMARY} strokeWidth="18" strokeLinecap="round" opacity="0.55" />
      {glove}
    </g>
  );
}

function Shoe({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M-18-24h48v24c38 3 66 17 66 38 0 17-16 25-42 25h-72Z" fill={CREAM} stroke={INK} strokeWidth="9" strokeLinejoin="round" />
      <path d="M-18 38h112" stroke={AMBER} strokeWidth="13" strokeLinecap="round" />
      <path d="M4-8l25 10M4 10l25 9" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

function Leg({ d, shoe }: { d: string; shoe: React.ReactNode }) {
  return (
    <g aria-hidden="true">
      <path d={d} fill="none" stroke={INK} strokeWidth="66" strokeLinecap="round" />
      <path d={d} fill="none" stroke={VIVID} strokeWidth="50" strokeLinecap="round" />
      {shoe}
    </g>
  );
}

function Hoodie({ transform = "" }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path
        d="M205 427c48-27 149-27 198 8l31 174c6 43-25 68-68 69H238c-43-1-72-27-66-69Z"
        fill={DEEP}
        stroke={INK}
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <path d="M238 430q64 48 132 2l-20 48q-48 28-94-2Z" fill={CREAM} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M304 478v188" stroke={LIME} strokeWidth="8" strokeDasharray="3 15" strokeLinecap="round" />
      <path d="M226 594h158l-18 62H244Z" fill={PRIMARY} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      <path d="M342 516c-25 5-48 25-57 51 20-8 34-22 42-40-17 13-27 31-29 52 25-9 43-33 44-63Z" fill={LIME} />
      <circle cx="258" cy="532" r="7" fill={AMBER} />
    </g>
  );
}

function Coin({ x, y, r = 72, rotate = -8 }: { x: number; y: number; r?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <circle r={r} fill={GOLD} stroke={INK} strokeWidth="10" />
      <circle r={r * 0.78} fill="none" stroke={AMBER} strokeWidth="7" strokeDasharray="4 12" />
      <text y={r * 0.36} textAnchor="middle" fontSize={r * 0.92} fontWeight="900" fill={DEEP} fontFamily="inherit">₦</text>
      <path d={`M${-r * 0.58} ${-r * 0.52}q${r * 0.28} ${-r * 0.25} ${r * 0.58} ${-r * 0.08}`} fill="none" stroke="#fff6e9" strokeWidth="10" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

function OversizedCard({ x, y, rotate = -8 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-132" y="-82" width="264" height="164" rx="30" fill={VIVID} stroke={INK} strokeWidth="10" />
      <path d="M88-82c-31 34-42 79-31 132 22-42 55-72 75-82Z" fill={LIME} opacity="0.9" />
      <rect x="-96" y="-42" width="52" height="38" rx="9" fill={GOLD} stroke={INK} strokeWidth="6" />
      <text x="-96" y="48" fontSize="25" fontWeight="850" letterSpacing="3" fill="#fff" fontFamily="inherit">•••• 2707</text>
      <text x="-96" y="-58" fontSize="21" fontWeight="900" fill="#fff" fontFamily="inherit">Subscriptions</text>
      <path d="M72 38c-18 4-34 18-40 37 15-6 25-16 30-29-12 10-19 23-21 38 18-7 31-24 31-46Z" fill="#fff" />
    </g>
  );
}

export function LuneFigure({ pose, className = "" }: { pose: LunePose; className?: string }) {
  if (pose === "sprawl") {
    return (
      <svg className={`lp-lune ${className}`} viewBox="0 0 620 560" role="img" aria-label="Lune the crescent character sprawled through the headline">
        <Arm d="M218 390C150 420 105 405 72 360" glove={<Glove x={58} y={344} scale={0.92} rotate={-24} />} />
        <Arm d="M365 398c62 28 112 18 151-25" glove={<Glove x={532} y={354} scale={0.92} rotate={24} flip />} />
        <Leg d="M250 452c-22 42-55 61-96 65" shoe={<Shoe x={122} y={501} rotate={-8} scale={0.82} />} />
        <Leg d="M350 455c28 38 64 52 104 48" shoe={<Shoe x={466} y={488} rotate={7} scale={0.82} />} />
        <LuneHead transform="translate(72 -28) rotate(-7 300 270)" />
      </svg>
    );
  }

  if (pose === "peek") {
    return (
      <svg className={`lp-lune ${className}`} viewBox="0 0 620 520" role="img" aria-label="Lune peeking and waving">
        <LuneHead transform="translate(88 34) rotate(5 300 270)" />
        <Glove x={94} y={430} scale={1.05} rotate={-18} />
        <Glove x={526} y={430} scale={1.05} rotate={18} flip />
      </svg>
    );
  }

  return (
    <svg className={`lp-lune ${className}`} viewBox="0 0 680 820" role="img" aria-label={`Lune the crescent character, ${pose} pose`}>
      {pose === "rates" && (
        <g aria-hidden="true">
          <path d="M28 704 150 624l92 48 112-118 96 54 202-176" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M28 704 150 624l92 48 112-118 96 54 202-176" fill="none" stroke={AMBER} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          {[150, 242, 354, 450].map((x, i) => <circle key={x} cx={x} cy={[624, 672, 554, 608][i]} r="15" fill={CREAM} stroke={INK} strokeWidth="7" />)}
        </g>
      )}

      <g transform={pose === "reach" ? "rotate(13 340 430)" : pose === "working" ? "rotate(-4 340 430)" : undefined}>
        {pose === "working" ? (
          <>
            <Leg d="M255 650c-72 38-128 42-184 20" shoe={<Shoe x={42} y={656} rotate={-12} />} />
            <Leg d="M382 650c54 44 112 58 176 42" shoe={<Shoe x={568} y={676} rotate={9} />} />
          </>
        ) : pose === "rates" ? (
          <>
            <Leg d="M258 650c-34 48-76 72-128 76" shoe={<Shoe x={98} y={714} rotate={-7} />} />
            <Leg d="M388 650c28 42 30 82 8 122" shoe={<Shoe x={382} y={756} rotate={5} />} />
          </>
        ) : pose === "reach" ? (
          <>
            <Leg d="M258 650c-58 42-116 55-174 42" shoe={<Shoe x={52} y={678} rotate={-14} />} />
            <Leg d="M388 650c36 54 82 80 140 84" shoe={<Shoe x={540} y={720} rotate={10} />} />
          </>
        ) : (
          <>
            <Leg d="M258 650c-18 54-48 86-92 102" shoe={<Shoe x={132} y={738} rotate={-5} />} />
            <Leg d="M388 650c24 52 58 84 104 98" shoe={<Shoe x={502} y={734} rotate={6} />} />
          </>
        )}

        {pose === "presenting" && (
          <>
            <Arm d="M218 478C142 458 96 410 78 338" glove={<Glove x={72} y={316} scale={1.02} rotate={-20} />} />
            <Arm d="M402 478c76-20 122-68 140-140" glove={<Glove x={548} y={316} scale={1.02} rotate={20} flip />} />
          </>
        )}
        {pose === "wave" && (
          <>
            <Arm d="M218 482c-58 34-92 82-104 142" glove={<Glove x={108} y={646} scale={0.98} rotate={-18} />} />
            <Arm d="M402 472c70-54 104-126 108-216" glove={<Glove x={514} y={228} scale={1.08} rotate={24} flip />} />
          </>
        )}
        {pose === "working" && (
          <>
            <Arm d="M218 492c-62 58-92 122-94 192" glove={<Glove x={120} y={704} scale={1.02} rotate={-18} />} />
            <Arm d="M402 486c66 8 118-18 158-76" glove={<Glove x={574} y={392} scale={1.04} rotate={28} flip />} />
          </>
        )}
        {pose === "rates" && (
          <>
            <Arm d="M218 486c-70-6-122-42-158-108" glove={<Glove x={48} y={356} scale={0.98} rotate={-28} />} />
            <Arm d="M402 486c58 34 104 38 150 14" glove={<Glove x={566} y={494} scale={1} rotate={20} flip />} />
          </>
        )}
        {pose === "reach" && (
          <>
            <Arm d="M218 486c-70 10-124-16-164-78" glove={<Glove x={40} y={390} scale={0.94} rotate={-26} />} />
            <Arm d="M402 492c72 48 116 112 132 192" glove={<Glove x={548} y={714} scale={1.72} rotate={18} flip />} />
          </>
        )}

        <Hoodie />
        <LuneHead transform="translate(28 -34)" />
      </g>

      {pose === "working" && (
        <g aria-hidden="true">
          <path d="M42 742h330l34 58H8Z" fill={CREAM} stroke={INK} strokeWidth="10" strokeLinejoin="round" />
          {[82, 142, 202, 262, 322].map((x) => <circle key={x} cx={x} cy="766" r="19" fill={x === 202 ? LIME : "#dff5e4"} stroke={INK} strokeWidth="6" />)}
          <Coin x={588} y={292} r={76} />
          <path d="M492 210q34-34 76-30M512 164q26-26 58-28" fill="none" stroke={AMBER} strokeWidth="9" strokeLinecap="round" />
        </g>
      )}
      {pose === "rates" && <OversizedCard x={500} y={350} rotate={-9} />}
      {pose === "wave" && (
        <g aria-hidden="true">
          <path d="M548 132q38 24 42 66M584 104q48 34 50 92" fill="none" stroke={AMBER} strokeWidth="10" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function MarkerCircle({ className = "" }: { className?: string }) {
  return (
    <svg className={`lp-marker ${className}`} viewBox="0 0 320 150" aria-hidden="true">
      <path d="M28 82C38 28 132 8 216 18c72 9 96 38 78 72-20 39-116 54-190 42C48 123 18 112 28 82Z" fill="none" stroke={AMBER} strokeWidth="10" strokeLinecap="round" />
      <path d="M42 98c42 28 164 34 226 4" fill="none" stroke={AMBER} strokeWidth="6" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

export function MarkerArrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`lp-marker ${className}`} viewBox="0 0 220 150" aria-hidden="true">
      <path d="M18 22c58 6 126 38 164 96" fill="none" stroke={AMBER} strokeWidth="11" strokeLinecap="round" />
      <path d="M142 112l42 12-22 24" fill="none" stroke={AMBER} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Starburst({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`lp-starburst ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120"><path d="M60 2l10 24 24-13-5 27 29 2-18 21 24 16-28 7 10 27-27-10-7 29-15-25-24 16 4-29-29-3 19-21L7 52l28-6L25 18l26 12Z" fill={AMBER} stroke={INK} strokeWidth="4" strokeLinejoin="round" /></svg>
      <span>{children}</span>
    </span>
  );
}

function PhoneStatus() {
  return (
    <div className="lp-phone-status" aria-hidden="true">
      <span>9:41</span>
      <span className="lp-phone-status-icons"><i className="lp-signal" /><i className="lp-wifi" /><i className="lp-battery" /></span>
    </div>
  );
}

function DashboardScreen() {
  return (
    <div className="lp-screen lp-screen-dashboard">
      <PhoneStatus />
      <div className="lp-screen-head">
        <div><small>Good morning</small><strong>Adaeze ☾</strong></div>
        <Mascot mood="wave" size={54} />
      </div>
      <div className="lp-mini-balance">
        <div className="lp-mini-balance-top"><span>Naira wallet</span><b>NGN</b></div>
        <div className="lp-mini-amount">₦284,750<span>.50</span></div>
        <p>Live status on every payment</p>
        <div className="lp-mini-actions"><span>Send ↗</span><span>+ Add</span><span>Convert</span></div>
      </div>
      <div className="lp-mini-tiles">
        <div><i>⚡</i><b>Pay bills</b><small>Token in seconds</small></div>
        <div><i>▭</i><b>Dollar cards</b><small>3 purpose cards</small></div>
      </div>
      <div className="lp-mini-section"><b>Wallet activity</b><span>See all →</span></div>
      <div className="lp-mini-tx"><i>⚡</i><div><b>Ikeja Electric</b><small>Token delivered</small></div><strong>−₦15,000</strong></div>
      <div className="lp-mini-tx lp-mini-tx-crop"><i>↗</i><div><b>Transfer to Femi</b><small>With receiving bank</small></div><strong>Pending</strong></div>
    </div>
  );
}

function SendScreen() {
  return (
    <div className="lp-screen lp-screen-send">
      <PhoneStatus />
      <div className="lp-screen-nav"><span>←</span><Wordmark size={19} /><Mascot mood="coin" size={42} /></div>
      <p className="lp-screen-kicker">Send money</p>
      <h3>Send <mark>₦25,000</mark> to <mark>Femi</mark> for <mark>rent</mark>?</h3>
      <div className="lp-recipient"><span>F</span><div><b>Femi Adebayo</b><small>GTBank •••• 4821 · name verified ✓</small></div></div>
      <div className="lp-fee-card">
        <div><span>Amount</span><b>₦25,000.00</b></div>
        <div><span>Fee</span><b>₦25.00</b></div>
        <div className="lp-fee-total"><span>Total leaving wallet</span><b>₦25,025.00</b></div>
      </div>
      <div className="lp-slide"><i>₦</i><span>Slide to send ₦25,000</span></div>
      <p className="lp-screen-note">If it fails, the full amount returns automatically.</p>
    </div>
  );
}

function CardsScreen() {
  return (
    <div className="lp-screen lp-screen-cards">
      <PhoneStatus />
      <div className="lp-screen-nav"><span>←</span><b>Dollar cards</b><span>＋</span></div>
      <p className="lp-screen-kicker">One card. One job.</p>
      <div className="lp-purpose-mini">
        <div><b>Subscriptions</b><small>Streaming, apps & renewals</small></div>
        <span className="lp-card-sticker">active ✓</span>
        <i className="lp-chip" />
        <p>•••• •••• •••• 2707</p>
        <div className="lp-card-bottom"><strong>$184<span>.20</span></strong><Mascot mood="coin" size={58} /></div>
      </div>
      <div className="lp-limit"><div><span>Monthly limit</span><b>$250</b></div><i><em /></i></div>
      <div className="lp-mini-tx"><i>↻</i><div><b>Netflix renews Friday</b><small>We’ll warn you 3 days early</small></div><strong>$15.49</strong></div>
      <div className="lp-freeze">❄ Freeze card</div>
    </div>
  );
}

export function IPhoneMockup({
  screen = "dashboard",
  className = "",
  label,
}: {
  screen?: "dashboard" | "send" | "cards";
  className?: string;
  label: string;
}) {
  return (
    <figure className={`lp-iphone ${className}`} role="img" aria-label={label}>
      <span className="lp-iphone-button lp-iphone-action" aria-hidden="true" />
      <span className="lp-iphone-button lp-iphone-vol-up" aria-hidden="true" />
      <span className="lp-iphone-button lp-iphone-vol-down" aria-hidden="true" />
      <span className="lp-iphone-button lp-iphone-power" aria-hidden="true" />
      <div className="lp-iphone-frame">
        <div className="lp-iphone-screen">
          {screen === "dashboard" && <DashboardScreen />}
          {screen === "send" && <SendScreen />}
          {screen === "cards" && <CardsScreen />}
          <span className="lp-dynamic-island" aria-hidden="true"><i /></span>
          <span className="lp-screen-glare" aria-hidden="true" />
          <span className="lp-home-indicator" aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
