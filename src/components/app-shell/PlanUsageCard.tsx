import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePlanAccess } from "@/contexts/plan-access-context";
import { getLearningProgress, type LearningProgress } from "@/lib/api/dashboard";
import { ownImageLimit, type CompanyAccess } from "@/lib/api/subscription";
import { cn } from "@/lib/utils";

const STATUS: Partial<Record<CompanyAccess["reason"], string>> = {
  trial_ended: "Ended",
  expired: "Expired",
  cancelled: "Cancelled",
  past_due: "Payment due",
};

const formatCount = (n: number) => n.toLocaleString("en-IN");

/**
 * The plan card in the Playground sidebar: whether the plan is active, and what is used of each
 * limit. Same numbers as "Your playground allowance" on the overview (AllowanceMeters).
 */
export const PlanUsageCard: React.FC<{ onOpenPlan: () => void; className?: string }> = ({ onOpenPlan, className }) => {
  const { data } = usePlanAccess();
  const location = useLocation();
  const [progress, setProgress] = useState<LearningProgress | null>(null);

  // Keep the counts fresh: on every page or step change, and when the tab is opened again
  useEffect(() => {
    let current = true;
    const load = () =>
      getLearningProgress()
        .then((p) => current && setProgress(p))
        .catch(() => undefined); // keep the last known numbers
    load();
    window.addEventListener("focus", load);
    return () => {
      current = false;
      window.removeEventListener("focus", load);
    };
  }, [location.pathname, location.search]);

  const access = data?.access;
  if (!access) return null;

  const active = access.mode === "full";
  const { limits } = access;
  const rows: { label: string; used: number | null | undefined; limit: number | null | undefined; fullIsNormal?: boolean }[] = [
    // Using the one project the plan has is how it's meant to be, so it isn't shown as a warning
    { label: "Active projects", used: data.usage?.projects, limit: limits.projects, fullIsNormal: true },
    { label: "Stored images", used: progress?.storedImages, limit: ownImageLimit(limits) },
    { label: "Training runs", used: progress?.trainingRunsThisMonth, limit: limits.trainingRunsPerMonth },
    { label: "Image predictions", used: progress?.predictionsThisMonth, limit: limits.predictionsPerMonth },
  ];

  return (
    <div className={cn("rounded-xl border bg-card px-3 py-2.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <p className="text-xs font-semibold leading-tight text-foreground">
          {access.plan === "trial" ? "Playground free trial" : "Playground subscription"}
        </p>
        <p className={cn("flex items-center gap-1 text-[11px] font-medium leading-4", active ? "text-emerald-700 dark:text-emerald-400" : "text-destructive")}>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
          {active ? "Active" : STATUS[access.reason] ?? "Not active"}
        </p>
      </div>

      <ul className="mt-1.5 space-y-1">
        {rows.map(({ label, used, limit, fullIsNormal }) => {
          const known = typeof used === "number";
          const limited = typeof limit === "number";
          const percent = known && limited && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
          const full = !fullIsNormal && known && limited && used >= limit;
          return (
            <li key={label}>
              <div className="flex items-baseline justify-between gap-2 text-[11px] leading-[14px]">
                <span className="text-muted-foreground">{label}</span>
                <span className={cn("whitespace-nowrap font-medium tabular-nums", full ? "text-destructive" : "text-foreground")}>
                  {known ? formatCount(used) : "–"}
                  {limited && <span className="font-normal text-muted-foreground"> / {formatCount(limit)}</span>}
                </span>
              </div>
              {limited && (
                <div aria-hidden="true" className="mt-0.5 h-0.5 overflow-hidden rounded-full bg-secondary dark:bg-foreground/15">
                  <div className={cn("h-full rounded-full transition-all", full ? "bg-destructive" : "bg-ring")} style={{ width: `${percent}%` }} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onOpenPlan}
        className="mt-1.5 block text-[11px] font-medium leading-4 text-foreground underline-offset-4 hover:underline"
      >
        Explore your plan →
      </button>
    </div>
  );
};
