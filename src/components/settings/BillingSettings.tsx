"use client";

import { useState } from "react";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { PLANS } from "@/lib/stripe";
import { toast } from "sonner";

export function BillingSettings() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpgrade = async (planId: string) => {
    setLoading(planId);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, billing: "monthly" }),
      });
      const { url, error } = await response.json();
      if (error) { toast.error(error); return; }
      if (url) window.location.href = url;
    } finally {
      setLoading(null);
    }
  };

  const plans = [PLANS.starter, PLANS.professional, PLANS.enterprise];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Current Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Zap className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="font-semibold capitalize">Free Trial Plan</p>
              <p className="text-xs text-slate-500">14 days free trial — upgrade to continue after trial</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <Card key={plan.id} className={plan.id === "professional" ? "border-orange-500 ring-1 ring-orange-500" : ""}>
            <CardContent className="p-5">
              {plan.id === "professional" && (
                <Badge className="mb-3 bg-orange-500">Most Popular</Badge>
              )}
              <h3 className="font-bold text-lg">{plan.name}</h3>
              <div className="flex items-baseline gap-1 my-2">
                <span className="text-2xl font-bold">${plan.price_monthly}</span>
                <span className="text-slate-400 text-sm">/mo</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                {plan.max_employees === -1 ? "Unlimited" : plan.max_employees} employees •{" "}
                {plan.max_sites === -1 ? "Unlimited" : plan.max_sites} sites
              </p>
              <ul className="space-y-1 mb-4">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                    <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={plan.id === "professional" ? "default" : "outline"}
                loading={loading === plan.id}
                onClick={() => handleUpgrade(plan.id)}
              >
                Upgrade to {plan.name}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
