"use client";

import { useState } from "react";
import { Check, Zap, AlertTriangle, Phone, Mail, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePlan } from "@/hooks/usePlan";
import { useLanguage } from "@/hooks/useLanguage";
import { EnterpriseInquiry } from "@/components/plan/EnterpriseInquiry";
import { PLANS } from "@/lib/stripe";
import { PLAN_LABELS, meetsOrExceedsPlan } from "@/lib/permissions";
import { toast } from "sonner";
import type { SubscriptionPlan } from "@/types";

export function BillingSettings() {
  const { plan, planInfo, maxEmployees, maxSites, daysLeftInTrial, isTrialExpired } = usePlan();
  const { t } = useLanguage();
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
        toast.success(`${t("billing.switching")} ${PLANS[planId as keyof typeof PLANS]?.name}`);
        setTimeout(() => window.location.reload(), 800);
        return;
      }

      if (data.url) window.location.href = data.url;
    } catch {
      toast.error(t("errors.network"));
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
        toast.success(t("billing.switching"));
        setTimeout(() => window.location.reload(), 800);
      }
    } catch {
      toast.error(t("errors.network"));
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
          <CardTitle className="text-sm font-semibold text-slate-700">{t("billing.currentPlan")}</CardTitle>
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
                      ? t("billing.trialExpired")
                      : daysLeftInTrial !== null
                      ? t("billing.daysLeft", { n: daysLeftInTrial })
                      : t("plan.trial")}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {maxEmployees === -1 ? t("common.unlimited") : t("billing.upToEmployees", { n: maxEmployees })} ·{" "}
                {maxSites === -1 ? t("common.unlimited") : t("billing.upToSites", { n: maxSites })}
              </p>
            </div>
            {plan !== "trial" && (
              <Badge className="bg-green-100 text-green-700">{t("common.active")}</Badge>
            )}
          </div>

          {plan === "trial" && isTrialExpired && (
            <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              {t("billing.trialExpiredMsg")}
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
                      <Badge className="mb-2 bg-orange-500 text-white text-xs">{t("billing.mostPopular")}</Badge>
                    )}
                    {isCurrent && (
                      <Badge className="mb-2 bg-green-500 text-white text-xs">{t("billing.currentPlanBadge")}</Badge>
                    )}
                    <h3 className="font-bold text-lg text-slate-900">{p.name}</h3>
                  </div>
                </div>

                {isEnterprise ? (
                  <div className="mb-4">
                    <p className="text-2xl font-bold text-slate-900">{t("billing.customPricing")}</p>
                    <p className="text-xs text-slate-400">{t("billing.contactForPricing")}</p>
                  </div>
                ) : (
                  <div className="mb-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">${p.price_monthly}</span>
                      <span className="text-slate-400 text-sm">{t("employees.perMonth")}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t("billing.saveYearly", {
                        yearly: p.price_yearly,
                        pct: Math.round((1 - p.price_yearly / (p.price_monthly * 12)) * 100)
                      })}
                    </p>
                  </div>
                )}

                <p className="text-xs text-slate-500 mb-4">
                  {p.max_employees === -1 ? t("common.unlimited") : p.max_employees}{" "}
                  {t("employees.title").toLowerCase()} ·{" "}
                  {p.max_sites === -1 ? t("common.unlimited") : p.max_sites}{" "}
                  {t("sites.title").toLowerCase()}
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
                    <Check className="h-4 w-4 mr-2" /> {t("billing.currentPlanBtn")}
                  </Button>
                ) : isEnterprise ? (
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-amber-500 hover:bg-amber-600 text-white gap-2"
                      onClick={() => setShowEnterprise(true)}
                    >
                      <Mail className="h-4 w-4" /> {t("billing.contactSales")}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={() => setShowEnterprise(true)}
                    >
                      <Phone className="h-4 w-4" /> {t("billing.bookDemo")}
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
                        {t("billing.switching")}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5" />
                        {t("billing.upgradeToPlan", { name: p.name })}
                      </span>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ── Testing notice ──────────────────────────────────────── */}
      <div className="border border-dashed border-blue-200 bg-blue-50 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <FlaskConical className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-blue-800 text-sm">Testing Mode — No payment required</p>
            <p className="text-xs text-blue-600 mt-0.5">
              Clicking any upgrade button instantly activates that plan. Payments will be enabled when the system goes live.
            </p>
          </div>
          <button
            onClick={handleResetToTrial}
            disabled={plan === "trial" || loadingPlan === "trial"}
            className="text-xs text-blue-500 hover:text-blue-700 font-medium underline underline-offset-2 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            {loadingPlan === "trial" ? "Resetting…" : "Reset to Trial"}
          </button>
        </div>
      </div>

      <EnterpriseInquiry open={showEnterprise} onClose={() => setShowEnterprise(false)} />
    </div>
  );
}
