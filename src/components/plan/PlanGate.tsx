"use client";

import { Lock, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlan } from "@/hooks/usePlan";
import { PLANS } from "@/lib/stripe";
import { PLAN_LABELS, meetsOrExceedsPlan } from "@/lib/permissions";
import type { SubscriptionPlan } from "@/types";

interface PlanGateProps {
  requiredPlan: SubscriptionPlan;
  feature: string;
  children: React.ReactNode;
}

const PLAN_GRADIENTS: Record<SubscriptionPlan, string> = {
  trial:        "from-slate-500/10 to-slate-600/5",
  starter:      "from-blue-500/10 to-blue-600/5",
  professional: "from-purple-500/10 to-purple-600/5",
  enterprise:   "from-amber-500/10 to-amber-600/5",
};

const PLAN_ICON_COLORS: Record<SubscriptionPlan, string> = {
  trial:        "bg-slate-100 text-slate-500",
  starter:      "bg-blue-100 text-blue-600",
  professional: "bg-purple-100 text-purple-600",
  enterprise:   "bg-amber-100 text-amber-600",
};

const PLAN_BTN_COLORS: Record<SubscriptionPlan, string> = {
  trial:        "bg-slate-600 hover:bg-slate-700",
  starter:      "bg-blue-600 hover:bg-blue-700",
  professional: "bg-purple-600 hover:bg-purple-700",
  enterprise:   "bg-amber-600 hover:bg-amber-700",
};

export function PlanGate({ requiredPlan, feature, children }: PlanGateProps) {
  const { plan, loading } = usePlan();

  if (loading) return null;

  if (meetsOrExceedsPlan(plan, requiredPlan)) return <>{children}</>;

  const planInfo = PLANS[requiredPlan];

  return (
    <div className={`flex items-center justify-center min-h-[60vh] bg-gradient-to-br ${PLAN_GRADIENTS[requiredPlan]} rounded-2xl`}>
      <div className="text-center max-w-lg mx-auto p-10">
        {/* Icon */}
        <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 ${PLAN_ICON_COLORS[requiredPlan]}`}>
          <Lock className="h-10 w-10" />
        </div>

        {/* Heading */}
        <div className="mb-2">
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest ${
            requiredPlan === "professional" ? "text-purple-600" :
            requiredPlan === "starter" ? "text-blue-600" :
            "text-amber-600"
          }`}>
            <Zap className="h-3 w-3" />
            {PLAN_LABELS[requiredPlan]} Feature
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          Unlock {feature}
        </h2>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          You&apos;re on the <strong className="text-slate-700">{PLAN_LABELS[plan]}</strong> plan.
          Upgrade to <strong className="text-slate-700">{planInfo.name}</strong> at{" "}
          <strong>${planInfo.price_monthly}/month</strong> to access {feature} and more.
        </p>

        {/* Feature list */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-8 text-left shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            {planInfo.name} includes
          </p>
          <ul className="space-y-2">
            {planInfo.features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-slate-700">
                <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <Button
          className={`gap-2 text-white w-full py-6 text-base font-semibold shadow-lg ${PLAN_BTN_COLORS[requiredPlan]}`}
          onClick={() => (window.location.href = "/settings?tab=billing")}
        >
          Upgrade to {planInfo.name}
          <ArrowRight className="h-5 w-5" />
        </Button>
        <p className="text-xs text-slate-400 mt-4">
          No long-term commitment · Cancel anytime
        </p>

        {/* Current plan note */}
        <p className="text-xs text-slate-400 mt-2">
          Current plan: <span className="font-semibold text-slate-600">{PLAN_LABELS[plan]}</span>
        </p>
      </div>
    </div>
  );
}
