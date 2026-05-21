import Link from "next/link";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Free Trial",
    price: 0,
    period: "14 days",
    tagline: "Try everything, free",
    features: [
      "Up to 5 employees",
      "1 construction site",
      "GPS attendance tracking",
      "Dashboard & reporting",
      "Mobile PWA access",
    ],
    cta: "Start Free Trial",
    href: "/register",
    highlight: false,
    badge: null,
  },
  {
    name: "Starter",
    price: 49,
    period: "/ month",
    tagline: "For small contractors",
    features: [
      "25 employees",
      "3 construction sites",
      "GPS attendance + geofencing",
      "Payroll & digital payslips",
      "Inventory management",
      "Projects & clients",
      "Email support",
    ],
    cta: "Get Starter",
    href: "/register",
    highlight: false,
    badge: null,
  },
  {
    name: "Professional",
    price: 99,
    period: "/ month",
    tagline: "For growing companies",
    features: [
      "100 employees",
      "10 construction sites",
      "Everything in Starter",
      "Procurement & POs",
      "Finance & invoicing",
      "Warehouse management",
      "Advanced analytics",
      "Priority support",
    ],
    cta: "Get Professional",
    href: "/register",
    highlight: true,
    badge: "Most Popular",
  },
  {
    name: "Enterprise",
    price: 199,
    period: "/ month",
    tagline: "For large contractors",
    features: [
      "Unlimited employees",
      "Unlimited sites",
      "Everything in Professional",
      "Dedicated account manager",
      "Custom integrations & API",
      "SLA + 24/7 priority support",
    ],
    cta: "Contact Sales",
    href: "/register",
    highlight: false,
    badge: null,
  },
] as const;

export function Pricing() {
  return (
    <section
      id="pricing"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-sm font-semibold text-orange-600 uppercase tracking-widest mb-3">
            Pricing
          </p>
          <h2
            id="pricing-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            Transparent Pricing, No Surprises
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Pay for what you use. Upgrade or cancel any time.
            Every plan starts with a free 14-day trial.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`relative bg-white rounded-2xl border flex flex-col ${
                plan.highlight
                  ? "border-orange-500 ring-2 ring-orange-500 shadow-2xl shadow-orange-100 scale-[1.02]"
                  : "border-slate-200 shadow-sm"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                    <Zap className="h-3 w-3" />
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className={`p-6 flex-1 flex flex-col ${plan.badge ? "pt-7" : ""}`}>
                <h3 className="font-bold text-lg text-slate-900">{plan.name}</h3>
                <p className="text-slate-500 text-sm mb-4">{plan.tagline}</p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-6">
                  {plan.price === 0 ? (
                    <span className="text-3xl font-black text-slate-900">Free</span>
                  ) : (
                    <>
                      <span className="text-3xl font-black text-slate-900">
                        ${plan.price}
                      </span>
                      <span className="text-slate-400 text-sm">{plan.period}</span>
                    </>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-2.5 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-sm text-slate-600"
                    >
                      <Check
                        className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                          plan.highlight ? "text-orange-500" : "text-emerald-500"
                        }`}
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  variant={plan.highlight ? "default" : "outline"}
                  className={`w-full ${
                    plan.highlight ? "shadow-md shadow-orange-200" : ""
                  }`}
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom note */}
        <p className="text-center text-sm text-slate-500 mt-8">
          All plans include a 14-day free trial · No credit card required to start ·
          Annual billing available at 20% off
        </p>
      </div>
    </section>
  );
}
