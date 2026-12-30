"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { services } from "@/lib/services";
import { seedState } from "@/lib/services/seed";
import type { AppState } from "@/lib/domain";

/** Server-render snapshot: identical on server and first client paint, so
 *  hydration never mismatches the localStorage-backed real state. */
let serverSnapshot: AppState | null = null;
function getServerSnapshot(): AppState {
  if (!serverSnapshot) serverSnapshot = seedState();
  return serverSnapshot;
}

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function useAppState(): AppState {
  const mounted = useMounted();
  const state = useSyncExternalStore(services.subscribe, services.getState, getServerSnapshot);
  return mounted ? state : getServerSnapshot();
}

export function useWallet(currency: "NGN" | "USD") {
  const s = useAppState();
  return s.wallets.find((w) => w.currency === currency)!;
}
