/** Money formatting. All amounts are integer minor units (kobo / cents). */

export function ngn(minor: number): string {
  const sign = minor < 0 ? "−" : "";
  return sign + "₦" + Math.abs(minor / 100).toLocaleString("en-NG", { maximumFractionDigits: 0 });
}
export function ngnFull(minor: number): string {
  const sign = minor < 0 ? "−" : "";
  return sign + "₦" + Math.abs(minor / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function usdFull(minor: number): string {
  const sign = minor < 0 ? "−" : "";
  return sign + "$" + Math.abs(minor / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function money(minor: number, currency: "NGN" | "USD"): string {
  return currency === "NGN" ? ngnFull(minor) : usdFull(minor);
}
/** Oversized main part + smaller grey kobo/cents. */
export function moneyParts(minor: number, currency: "NGN" | "USD"): { main: string; cents: string } {
  const abs = Math.abs(minor);
  const symbol = currency === "NGN" ? "₦" : "$";
  const main = (minor < 0 ? "−" : "") + symbol + Math.floor(abs / 100).toLocaleString(currency === "NGN" ? "en-NG" : "en-US");
  return { main, cents: "." + String(abs % 100).padStart(2, "0") };
}
export function signed(minor: number, currency: "NGN" | "USD"): string {
  return (minor >= 0 ? "+" : "−") + money(Math.abs(minor), currency);
}
/** Parse a user-typed major-unit amount ("25,000.50") to minor units. */
export function parseAmount(input: string): number {
  const n = Number(input.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}
export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
