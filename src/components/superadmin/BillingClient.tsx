"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  price_monthly: number;
  max_employees: number;
  max_sites: number;
  features: string[];
}

export function BillingClient({ plans }: { plans: Plan[] }) {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.billing.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.billing.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold capitalize">{plan.name}</CardTitle>
                <Badge variant="secondary" className="text-xs">{plan.id}</Badge>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold">${plan.price_monthly}</span>
                <span className="text-slate-400 text-sm">{t("superadmin.billing.perMonth")}</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-slate-500">
                  {t("superadmin.billing.employees")}{" "}
                  <strong>{plan.max_employees === -1 ? t("superadmin.billing.unlimited") : plan.max_employees}</strong>
                </p>
                <p className="text-xs text-slate-500">
                  {t("superadmin.billing.sites")}{" "}
                  <strong>{plan.max_sites === -1 ? t("superadmin.billing.unlimited") : plan.max_sites}</strong>
                </p>
              </div>
              <ul className="space-y-1">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                    <Check className="h-3 w-3 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
