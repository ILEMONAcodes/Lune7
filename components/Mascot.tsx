"use client";
/** Lune — geometric crescent-moon character built from the logo crescent.
 *  Mature-playful shapes, reused as avatar, empty states, success, onboarding. */
export type MascotMood = "wave" | "sleep" | "celebrate" | "coin" | "calm";

export function Mascot({ mood = "wave", size = 96, className = "" }: { mood?: MascotMood; size?: number; className?: string }) {
  const eye = mood === "sleep"
    ? <path d="M62 92q7 6 14 0M96 92q7 6 14 0" stroke="#063F2E" strokeWidth="5" fill="none" strokeLinecap="round" />
    : <><circle cx="69" cy="90" r="6" fill="#063F2E" /><circle cx="103" cy="90" r="6" fill="#063F2E" /></>;
  const mouth = mood === "celebrate"
    ? <path d="M72 108q14 16 28 0q-3 14-14 14t-14-14Z" fill="#063F2E" />
    : mood === "sleep"
      ? <circle cx="86" cy="112" r="5" fill="none" stroke="#063F2E" strokeWidth="4" />
      : <path d="M74 106q12 10 24 0" stroke="#063F2E" strokeWidth="5" fill="none" strokeLinecap="round" />;
  return (
    <svg className={`mascot mascot-${mood} ${className}`} width={size} height={size} viewBox="0 0 172 172" role="img" aria-label="Lune, the Lune7 crescent character">
      {/* crescent body: deep crescent + vivid tail sweep, echoing the logo 7 */}
      <path d="M126 14a72 72 0 1 0 32 104A58 58 0 0 1 126 14Z" fill="#B7F04A" />
      <path d="M126 14a72 72 0 1 0 32 104A58 58 0 0 1 126 14Z" fill="none" stroke="#063F2E" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="52" cy="104" r="9" fill="#FFD9A0" opacity="0.9" />
      <circle cx="120" cy="104" r="9" fill="#FFD9A0" opacity="0.9" />
      {eye}{mouth}
      {mood === "wave" && <path d="M140 96q22-14 16-34" stroke="#063F2E" strokeWidth="9" fill="none" strokeLinecap="round" />}
      {mood === "celebrate" && <>
        <path d="M30 84q-18-16-10-34M142 84q18-16 10-34" stroke="#063F2E" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M22 30l4 10 10 1-8 7 2 10-10-6-9 6 2-10-8-7 10-1Z" fill="#E9C46A" stroke="#063F2E" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="152" cy="34" r="6" fill="#00A86B" />
      </>}
      {mood === "sleep" && <text x="132" y="52" fontSize="30" fontWeight="800" fill="#0B6B45" fontFamily="inherit">z</text>}
      {mood === "coin" && <>
        <circle cx="138" cy="122" r="24" fill="#E9C46A" stroke="#063F2E" strokeWidth="5" />
        <text x="138" y="133" textAnchor="middle" fontSize="26" fontWeight="850" fill="#063F2E" fontFamily="inherit">₦</text>
      </>}
      <ellipse cx="66" cy="158" rx="14" ry="6" fill="#063F2E" />
      <ellipse cx="104" cy="158" rx="14" ry="6" fill="#063F2E" />
    </svg>
  );
}

export function Sticker({ children, tone = "lime", rotate = -5, className = "" }: { children: React.ReactNode; tone?: "lime" | "gold" | "mint" | "deep"; rotate?: number; className?: string }) {
  return <span className={`sticker sticker-${tone} ${className}`} style={{ transform: `rotate(${rotate}deg)` }}>{children}</span>;
}
