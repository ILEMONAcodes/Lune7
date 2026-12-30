export type ScreenId =
  // Phase 1 — MVP
  | "splash" | "onboarding" | "signup" | "otp" | "pin" | "kyc"
  | "home" | "add-money" | "send" | "bills" | "airtime" | "electricity"
  | "cable" | "history" | "tx-detail" | "categories" | "referrals"
  | "security" | "profile" | "notifications" | "states"
  // Phase 2
  | "cards" | "create-card" | "card-detail" | "card-settings" | "subscriptions"
  | "gift-cards" | "gift-buy" | "my-gift-cards" | "esim" | "esim-detail"
  | "rewards" | "analytics" | "budgets"
  // Phase 3
  | "wallets" | "usd-wallet" | "convert" | "sell-gift-card" | "trade-status"
  | "rates" | "pockets" | "create-pocket" | "pocket-detail" | "split"
  | "group-detail" | "shop" | "product" | "order-tracking";

export type Nav = {
  go: (id: ScreenId) => void;
  back: () => void;
  current: ScreenId;
};

export type ScreenMeta = {
  id: ScreenId;
  name: string;
  feature: string; // PRD feature label
};

export type PhaseGroup = {
  phase: string;
  blurb: string;
  screens: ScreenMeta[];
};
