/** Money formatting. Amounts in the real product are integer minor units;
 *  this prototype uses plain numbers for display only. */

export function ngn(n: number): string {
  return "₦" + n.toLocaleString("en-NG", { maximumFractionDigits: 0 });
}

export function ngnKobo(n: number): { main: string; cents: string } {
  const [main, cents = "00"] = n.toFixed(2).split(".");
  return { main: "₦" + Number(main).toLocaleString("en-NG"), cents: "." + cents };
}

export function usd(n: number): { main: string; cents: string } {
  const [main, cents = "00"] = n.toFixed(2).split(".");
  return { main: "$" + Number(main).toLocaleString("en-US"), cents: "." + cents };
}

export function signedNgn(n: number): string {
  return (n >= 0 ? "+" : "−") + ngn(Math.abs(n));
}

/** Sample FX used across the prototype. Not a real rate. */
export const SAMPLE_USD_NGN = 1650;
