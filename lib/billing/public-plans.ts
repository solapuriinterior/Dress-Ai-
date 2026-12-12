/**
 * Draft public plan catalogue for Dress AI's hybrid subscription + credits model.
 *
 * These are proposed launch values, not live checkout prices. Keep all money in
 * integer minor units and never use this client-visible catalogue as an authority
 * for entitlements or payment amounts; the server/database catalogue is canonical.
 */

export type BillingInterval = "month" | "year";
export type Market = "IN" | "INTL";

export type PlanKey = "starter" | "growth" | "pro" | "enterprise";

export interface PlanEntitlements {
  shops: number;
  monthlyCredits: number;
  teamSeats: number;
  apiAccess: boolean;
  embedWidget: boolean;
  prioritySupport: boolean;
}

export interface PublicPlan {
  key: PlanKey;
  name: string;
  description: string;
  /** Proposed INR price in paise. Null means sales-assisted pricing. */
  indiaMonthlyAmount: number | null;
  /** International price is intentionally unset until markets/providers are approved. */
  internationalMonthlyAmount: number | null;
  entitlements: PlanEntitlements;
}

export const PUBLIC_PLANS: readonly PublicPlan[] = [
  {
    key: "starter",
    name: "Starter",
    description: "For a small boutique getting started with virtual try-on.",
    indiaMonthlyAmount: 99_900,
    internationalMonthlyAmount: null,
    entitlements: {
      shops: 1,
      monthlyCredits: 100,
      teamSeats: 1,
      apiAccess: false,
      embedWidget: true,
      prioritySupport: false,
    },
  },
  {
    key: "growth",
    name: "Growth",
    description: "For growing stores that want more customer try-ons.",
    indiaMonthlyAmount: 299_900,
    internationalMonthlyAmount: null,
    entitlements: {
      shops: 3,
      monthlyCredits: 500,
      teamSeats: 3,
      apiAccess: true,
      embedWidget: true,
      prioritySupport: false,
    },
  },
  {
    key: "pro",
    name: "Pro",
    description: "For established retailers and higher-volume catalogues.",
    indiaMonthlyAmount: 599_900,
    internationalMonthlyAmount: null,
    entitlements: {
      shops: 10,
      monthlyCredits: 1_500,
      teamSeats: 10,
      apiAccess: true,
      embedWidget: true,
      prioritySupport: true,
    },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    description: "Custom limits and commercial terms for larger brands.",
    indiaMonthlyAmount: null,
    internationalMonthlyAmount: null,
    entitlements: {
      shops: 0,
      monthlyCredits: 0,
      teamSeats: 0,
      apiAccess: true,
      embedWidget: true,
      prioritySupport: true,
    },
  },
] as const;
