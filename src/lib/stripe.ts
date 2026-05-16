import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-04-22.dahlia",
    });
  }
  return _stripe;
}

/** @deprecated Use getStripe() instead */
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export const PLANS = {
  trial: {
    id: "trial",
    name: "Free Trial",
    price_monthly: 0,
    price_yearly: 0,
    max_employees: 5,
    max_sites: 1,
    features: ["5 employees", "1 site", "Basic attendance", "Basic reports"],
  },
  starter: {
    id: "starter",
    name: "Starter",
    price_monthly: 49,
    price_yearly: 490,
    max_employees: 25,
    max_sites: 3,
    stripe_price_id_monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    stripe_price_id_yearly: process.env.STRIPE_PRICE_STARTER_YEARLY,
    features: ["25 employees", "3 sites", "GPS attendance", "Payroll", "Inventory", "Email support"],
  },
  professional: {
    id: "professional",
    name: "Professional",
    price_monthly: 99,
    price_yearly: 990,
    max_employees: 100,
    max_sites: 10,
    stripe_price_id_monthly: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY,
    stripe_price_id_yearly: process.env.STRIPE_PRICE_PROFESSIONAL_YEARLY,
    features: ["100 employees", "10 sites", "All features", "Procurement", "Finance", "Priority support"],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    price_monthly: 199,
    price_yearly: 1990,
    max_employees: -1,
    max_sites: -1,
    stripe_price_id_monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY,
    stripe_price_id_yearly: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY,
    features: ["Unlimited employees", "Unlimited sites", "All features", "Custom integrations", "24/7 support", "SLA"],
  },
};
