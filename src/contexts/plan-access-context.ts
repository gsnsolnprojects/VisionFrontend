import { createContext, useContext } from "react";
import type { SubscriptionResponse } from "@/lib/api/subscription";

export type PlanAccessContextType = {
  /** GET /api/subscription result for the user's company, or null before it loads / without a company */
  data: SubscriptionResponse | null;
  loading: boolean;
  /** The plan couldn't be loaded and none is known from before */
  failed: boolean;
  /** true when the company has no active plan: viewing only, no creating or running */
  isViewOnly: boolean;
  refresh: () => Promise<void>;
};

export const PlanAccessContext = createContext<PlanAccessContextType>({
  data: null,
  loading: false,
  failed: false,
  isViewOnly: false,
  refresh: async () => {},
});

export const usePlanAccess = () => useContext(PlanAccessContext);

export const PLAN_REQUIRED_MESSAGE = "Your workspace needs an active plan to do this. Choose a plan in Settings → Billing.";
export const BILLING_ROUTE = "/dashboard/settings/billing";

/** Milliseconds left in a running free trial, or null when the organisation isn't on one */
export function trialMsLeft(data: SubscriptionResponse | null, now = Date.now()): number | null {
  const endsAt = data?.access?.reason === "trial" ? data.access.trial?.endsAt : null;
  return endsAt ? Math.max(0, new Date(endsAt).getTime() - now) : null;
}

/** "5h 20m", "42m", "less than a minute" */
export function formatTimeLeft(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return "less than a minute";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

/**
 * Why a new member can't be added right now (no plan, or the plan's user limit is
 * reached), or null when adding is fine / not known yet.
 */
export function memberLimitMessage(data: SubscriptionResponse | null): string | null {
  if (!data) return null;
  if (data.access?.mode === "view_only") return PLAN_REQUIRED_MESSAGE;
  const limit = data.access?.limits?.users;
  const used = data.usage?.users ?? 0;
  if (typeof limit === "number" && used >= limit) {
    return `Your plan includes ${limit} user${limit === 1 ? "" : "s"}. Upgrade in Settings → Billing to add more members.`;
  }
  return null;
}
