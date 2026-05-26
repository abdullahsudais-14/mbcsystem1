export const dynamic = "force-dynamic";

import { PLANS } from "@/lib/stripe";
import { BillingClient } from "@/components/superadmin/BillingClient";

export default function BillingPage() {
  const plans = Object.values(PLANS).map((p) => ({
    id:             p.id,
    name:           p.name,
    price_monthly:  p.price_monthly,
    max_employees:  p.max_employees,
    max_sites:      p.max_sites,
    features:       p.features,
  }));

  return <BillingClient plans={plans} />;
}
