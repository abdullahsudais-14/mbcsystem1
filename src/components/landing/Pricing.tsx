import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Free Trial",
    price: 0,
    period: "14 days",
    description: "Try everything free",
    features: ["5 employees", "1 site", "Basic attendance", "Dashboard", "No credit card needed"],
    cta: "Start Free Trial",
    href: "/register",
    highlight: false,
  },
  {
    name: "Starter",
    price: 49,
    period: "per month",
    description: "For small contractors",
    features: ["25 employees", "3 sites", "GPS attendance", "Payroll & payslips", "Inventory management", "Email support"],
    cta: "Get Started",
    href: "/register",
    highlight: false,
  },
  {
    name: "Professional",
    price: 99,
    period: "per month",
    description: "For growing companies",
    features: ["100 employees", "10 sites", "All Starter features", "Procurement & POs", "Finance & invoicing", "Priority support"],
    cta: "Get Started",
    href: "/register",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: 199,
    period: "per month",
    description: "For large contractors",
    features: ["Unlimited employees", "Unlimited sites", "All Professional features", "Custom integrations", "Dedicated manager", "SLA & 24/7 support"],
    cta: "Contact Sales",
    href: "/register",
    highlight: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-slate-600">No hidden fees. Cancel anytime.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`bg-white rounded-2xl border p-6 flex flex-col ${plan.highlight ? "border-orange-500 ring-2 ring-orange-500 shadow-xl" : "border-slate-200"}`}
            >
              {plan.highlight && (
                <Badge className="self-start mb-3 bg-orange-500">Most Popular</Badge>
              )}
              <h3 className="font-bold text-lg text-slate-900">{plan.name}</h3>
              <p className="text-slate-500 text-sm mb-3">{plan.description}</p>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-3xl font-bold text-slate-900">${plan.price}</span>
                <span className="text-slate-400 text-sm">/{plan.period}</span>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={plan.highlight ? "default" : "outline"}
                className="w-full"
              >
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
