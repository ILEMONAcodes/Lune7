/** Lune7 crescent-seven mark. The 7 is the mark: crescent top bar + sweeping tail.
 *  Wordmark is title case "Lune7" — never all caps. */

export function Mark({
  size = 40,
  reversed = false,
}: {
  size?: number;
  reversed?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" role="img" aria-label="Lune7 logo">
      <path fill={reversed ? "#FFFFFF" : "#063F2E"} d="M36 78Q128 22 220 78l-4 34Q128 62 40 112Z" />
      <path fill={reversed ? "#B7F04A" : "#00A86B"} d="M220 78l-44 6Q154 152 94 228l42 6Q196 158 220 78Z" />
    </svg>
  );
}

export function Wordmark({
  size = 28,
  reversed = false,
  withMark = true,
}: {
  size?: number;
  reversed?: boolean;
  withMark?: boolean;
}) {
  return (
    <span className="wordmark" style={{ fontSize: size, color: reversed ? "#fff" : "#063F2E" }}>
      {withMark && <Mark size={size * 1.15} reversed={reversed} />}
      <span>
        Lune<span style={{ color: reversed ? "#B7F04A" : "#00A86B" }}>7</span>
      </span>
    </span>
  );
}

export function AppIcon({ size = 72 }: { size?: number }) {
  return (
    <span
      className="app-icon"
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
      aria-label="Lune7 app icon"
    >
      <Mark size={size * 0.72} reversed />
    </span>
  );
}
