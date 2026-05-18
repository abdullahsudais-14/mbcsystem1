"use client";

import { useState } from "react";
import { AlertTriangle, X, ArrowRight } from "lucide-react";
import { usePlan } from "@/hooks/usePlan";

export function TrialBanner() {
  const { plan, daysLeftInTrial, isTrialExpired, loading } = usePlan();
  const [dismissed, setDismissed] = useState(false);

  if (loading || plan !== "trial" || dismissed) return null;
  if (daysLeftInTrial === null) return null;
  if (daysLeftInTrial > 7 && !isTrialExpired) return null;

  const isUrgent = daysLeftInTrial <= 2 || isTrialExpired;

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm ${
        isUrgent
          ? "bg-red-500 text-white"
          : "bg-orange-500 text-white"
      }`}
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        {isTrialExpired ? (
          <span>
            Your free trial has <strong>expired</strong>. Upgrade now to keep access to your data.
          </span>
        ) : (
          <span>
            Your free trial expires in <strong>{daysLeftInTrial} day{daysLeftInTrial !== 1 ? "s" : ""}</strong>.
            Upgrade to keep access.
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => (window.location.href = "/settings?tab=billing")}
          className="flex items-center gap-1 font-semibold underline underline-offset-2 hover:no-underline"
        >
          Upgrade now <ArrowRight className="h-3.5 w-3.5" />
        </button>
        {!isTrialExpired && (
          <button
            onClick={() => setDismissed(true)}
            className="ml-1 opacity-80 hover:opacity-100"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
