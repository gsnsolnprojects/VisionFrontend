import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlanAccess, BILLING_ROUTE, trialMsLeft, formatTimeLeft } from "@/contexts/plan-access-context";
import { useWorkspaceKind } from "@/lib/workspaceKind";

/** Free trial running: time left, ticking every 30 seconds; reloads access when it runs out */
const TrialBanner: React.FC = () => {
  const { data, refresh } = usePlanAccess();
  const navigate = useNavigate();
  const location = useLocation();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = trialMsLeft(data, now);
  useEffect(() => {
    if (left === 0) refresh();
  }, [left, refresh]);
  if (left === null) return null;

  const canManage = !!data?.billing?.canManage;
  const lastHours = left < 3 * 60 * 60 * 1000;

  return (
    <div
      className={`mb-4 flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${
        lastHours ? "border-amber-500/40 bg-amber-500/10" : "border-pg-accent-mid/40 bg-pg-accent/15"
      }`}
    >
      <div className="flex items-center gap-3 text-sm">
        <Clock className={`h-5 w-5 shrink-0 ${lastHours ? "text-amber-700 dark:text-amber-400" : "text-pg-accent-strong"}`} />
        <p>
          <span className="font-medium">Free trial: {formatTimeLeft(left)} left.</span>{" "}
          <span className="text-muted-foreground">
            {canManage
              ? "Everything you make is kept when you subscribe."
              : "Ask your workspace admin to subscribe to keep going."}
          </span>
        </p>
      </div>
      {canManage && location.pathname !== BILLING_ROUTE && (
        <Button size="sm" className="shrink-0" onClick={() => navigate(BILLING_ROUTE)}>
          Subscribe
        </Button>
      )}
    </div>
  );
};

/** Shown across the app while the company has no active plan (view-only), or a running free trial */
export const PlanRequiredBanner: React.FC = () => {
  const { isViewOnly, data } = usePlanAccess();
  const navigate = useNavigate();
  const location = useLocation();
  const preview = useWorkspaceKind() === "preview";

  if (data?.access?.reason === "trial") return <TrialBanner />;
  if (!isViewOnly || preview) return null;

  const canManage = !!data?.billing?.canManage;
  const trialEnded = data?.access?.reason === "trial_ended";
  const lapsed = data?.access?.reason && !["no_plan", "none"].includes(data.access.reason);

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
        <div className="text-sm">
          <p className="font-medium">
            {trialEnded
              ? "Your free trial has ended"
              : lapsed
                ? "Your plan is no longer active"
                : "Choose a plan to start using Vision-M"}
          </p>
          <p className="text-muted-foreground">
            {trialEnded
              ? canManage
                ? "Your datasets, labels and models are saved. Subscribe to train and test again, and everything opens straight away."
                : "Your datasets, labels and models are saved. Ask your workspace admin to subscribe to keep going."
              : canManage
                ? "You can look around, but creating projects, adding datasets, labelling, training and inference need an active plan."
                : "You can look around. Ask your workspace admin to choose a plan to unlock projects, labelling, training and inference."}
          </p>
        </div>
      </div>
      {canManage && location.pathname !== BILLING_ROUTE && (
        <Button size="sm" className="shrink-0" onClick={() => navigate(BILLING_ROUTE)}>
          {trialEnded ? "Subscribe" : "Choose a plan"}
        </Button>
      )}
    </div>
  );
};
