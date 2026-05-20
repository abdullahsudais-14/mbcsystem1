export const dynamic = "force-dynamic";

import { PLANS } from "@/lib/stripe";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export default function BillingPage() {
  const plans = Object.values(PLANS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Subscription Plans</h1>
        <p className="text-sm text-slate-500">Configure Stripe pricing and plan features</p>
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
                <span className="text-slate-400 text-sm">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-slate-500">
                  Employees: <strong>{plan.max_employees === -1 ? "Unlimited" : plan.max_employees}</strong>
                </p>
                <p className="text-xs text-slate-500">
                  Sites: <strong>{plan.max_sites === -1 ? "Unlimited" : plan.max_sites}</strong>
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
