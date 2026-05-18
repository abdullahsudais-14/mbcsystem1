"use client";

import { useState } from "react";
import { Check, Zap, Lock, AlertTriangle, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePlan } from "@/hooks/usePlan";
import { EnterpriseInquiry } from "@/components/plan/EnterpriseInquiry";
import { PLANS } from "@/lib/stripe";
import { PLAN_LABELS, meetsOrExceedsPlan } from "@/lib/permissions";
import { toast } from "sonner";
import type { SubscriptionPlan } from "@/types";

const STRIPE_CONFIGURED =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL && // always true; used as a proxy check
  true; // actual check happens server-side

export function BillingSettings() {
  const { plan, planInfo, maxEmployees, maxSites, daysLeftInTrial, isTrialExpired } = usePlan();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [showEnterprise, setShowEnterprise] = useState(false);

  const handleUpgrade = async (planId: string) => {
    if (planId === "enterprise") {
      setShowEnterprise(true);
      return;
    }

    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, billing: "monthly" }),
      });
      const data = await res.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      if (data.devMode) {
        // Dev/test mode — plan updated directly in DB, just reload
        toast.success(`Switched to ${PLANS[planId as keyof typeof PLANS]?.name} (Test Mode)`);
        setTimeout(() => window.location.reload(), 800);
        return;
      }

      if (data.url) window.location.href = data.url;
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleResetToTrial = async () => {
    setLoadingPlan("trial");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "reset_trial" }),
      });
      const data = await res.json();
      if (data.devMode) {
        toast.success("Reset to Free Trial (Test Mode)");
        setTimeout(() => window.location.reload(), 800);
      }
    } catch {
      toast.error("Network error.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const upgradePlans = (
    Object.values(PLANS) as (typeof PLANS)[SubscriptionPlan][]
  ).filter((p) => p.id !== "trial");

  return (
    <div className="space-y-6">
      {/* Current plan card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-slate-700">Current Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Zap className="h-6 w-6 text-orange-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-slate-900 capitalize">{planInfo.name}</p>
                {plan === "trial" && (
                  <Badge
                    variant="secondary"
                    className={isTrialExpired ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"}
                  >
                    {isTrialExpired
                      ? "Trial Expired"
                      : daysLeftInTrial !== null
                      ? `${daysLeftInTrial} day${daysLeftInTrial !== 1 ? "s" : ""} left`
                      : "Trial"}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {maxEmployees === -1 ? "Unlimited" : `Up to ${maxEmployees}`} employees ·{" "}
                {maxSites === -1 ? "Unlimited" : `Up to ${maxSites}`} sites
              </p>
            </div>
            {plan !== "trial" && (
              <Badge className="bg-green-100 text-green-700">Active</Badge>
            )}
          </div>

          {plan === "trial" && isTrialExpired && (
            <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              Your trial has expired. Upgrade to continue using BuildCore Pro.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plan grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {upgradePlans.map((p) => {
          const isCurrent = plan === p.id;
          const isPro = p.id === "professional";
          const isEnterprise = p.id === "enterprise";

          return (
            <Card
              key={p.id}
              className={
                isCurrent
                  ? "border-green-400 ring-1 ring-green-400"
                  : isPro
                  ? "border-orange-400 ring-1 ring-orange-400"
                  : ""
              }
            >
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    {isPro && !isCurrent && (
                      <Badge className="mb-2 bg-orange-500 text-white text-xs">Most Popular</Badge>
                    )}
                    {isCurrent && (
                      <Badge className="mb-2 bg-green-500 text-white text-xs">Current Plan</Badge>
                    )}
                    <h3 className="font-bold text-lg text-slate-900">{p.name}</h3>
                  </div>
                </div>

                {isEnterprise ? (
                  <div className="mb-4">
                    <p className="text-2xl font-bold text-slate-900">Custom</p>
                    <p className="text-xs text-slate-400">Contact us for pricing</p>
                  </div>
                ) : (
                  <div className="mb-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">${p.price_monthly}</span>
                      <span className="text-slate-400 text-sm">/mo</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      or ${p.price_yearly}/yr (save {Math.round((1 - p.price_yearly / (p.price_monthly * 12)) * 100)}%)
                    </p>
                  </div>
                )}

                <p className="text-xs text-slate-500 mb-4">
                  {p.max_employees === -1 ? "Unlimited" : p.max_employees} employees ·{" "}
                  {p.max_sites === -1 ? "Unlimited" : p.max_sites} sites
                </p>

                <ul className="space-y-2 mb-6 flex-1">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <Button disabled variant="outline" className="w-full">
                    <Check className="h-4 w-4 mr-2" /> Current Plan
                  </Button>
                ) : isEnterprise ? (
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-amber-500 hover:bg-amber-600 text-white gap-2"
                      onClick={() => setShowEnterprise(true)}
                    >
                      <Mail className="h-4 w-4" /> Contact Sales
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => setShowEnterprise(true)}
                    >
                      <Phone className="h-4 w-4" /> Book Demo
                    </Button>
                  </div>
                ) : (
                  <Button
                    className={
                      isPro
                        ? "w-full bg-orange-500 hover:bg-orange-600 text-white"
                        : "w-full"
                    }
                    variant={isPro ? "default" : "outline"}
                    disabled={loadingPlan === p.id}
                    onClick={() => handleUpgrade(p.id)}
                  >
                    {loadingPlan === p.id ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Redirecting…
                      </span>
                    ) : (
                      `Upgrade to ${p.name}`
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ── Dev / Test mode panel ───────────────────────────────── */}
      <div className="border border-dashed border-amber-300 bg-amber-50 rounded-xl p-5">
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">Test Mode — No payment required</p>
            <p className="text-xs text-amber-700 mt-0.5">
              Stripe is not configured. Click any plan below to activate it instantly for testing.
              Add real Stripe keys to <code className="bg-amber-100 px-1 rounded font-mono">.env.local</code> when ready to go live.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["trial", "starter", "professional", "enterprise"] as const).map((p) => (
            <button
              key={p}
              disabled={plan === p || loadingPlan === p}
              onClick={() =>
                p === "enterprise"
                  ? setShowEnterprise(true)
                  : p === "trial"
                  ? handleResetToTrial()
                  : handleUpgrade(p)
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                plan === p
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-slate-700 border-slate-300 hover:border-orange-400 hover:text-orange-600"
              }`}
            >
              {loadingPlan === p ? "Switching…" : plan === p ? `✓ ${PLAN_LABELS[p]}` : `Switch to ${PLAN_LABELS[p]}`}
            </button>
          ))}
        </div>
      </div>

      <EnterpriseInquiry open={showEnterprise} onClose={() => setShowEnterprise(false)} />
    </div>
  );
}
