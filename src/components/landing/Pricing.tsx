"use client";

import Link from "next/link";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";

export function Pricing() {
  const { t } = useLanguage();

  const PLANS = [
    {
      nameKey: "landing.pricing.freeTrialName",
      price: 0,
      periodKey: "landing.pricing.freeTrialPeriod",
      taglineKey: "landing.pricing.freeTrialTagline",
      featureKeys: [
        "landing.pricing.freeTrialF1",
        "landing.pricing.freeTrialF2",
        "landing.pricing.freeTrialF3",
        "landing.pricing.freeTrialF4",
        "landing.pricing.freeTrialF5",
      ],
      ctaKey: "landing.pricing.freeTrialCTA",
      href: "/register",
      highlight: false,
      badgeKey: null,
    },
    {
      nameKey: "landing.pricing.starterName",
      price: 49,
      periodKey: "landing.pricing.perMonth",
      taglineKey: "landing.pricing.starterTagline",
      featureKeys: [
        "landing.pricing.starterF1",
        "landing.pricing.starterF2",
        "landing.pricing.starterF3",
        "landing.pricing.starterF4",
        "landing.pricing.starterF5",
        "landing.pricing.starterF6",
        "landing.pricing.starterF7",
      ],
      ctaKey: "landing.pricing.starterCTA",
      href: "/register",
      highlight: false,
      badgeKey: null,
    },
    {
      nameKey: "landing.pricing.professionalName",
      price: 99,
      periodKey: "landing.pricing.perMonth",
      taglineKey: "landing.pricing.professionalTagline",
      featureKeys: [
        "landing.pricing.professionalF1",
        "landing.pricing.professionalF2",
        "landing.pricing.professionalF3",
        "landing.pricing.professionalF4",
        "landing.pricing.professionalF5",
        "landing.pricing.professionalF6",
        "landing.pricing.professionalF7",
        "landing.pricing.professionalF8",
      ],
      ctaKey: "landing.pricing.professionalCTA",
      href: "/register",
      highlight: true,
      badgeKey: "landing.pricing.professionalBadge",
    },
    {
      nameKey: "landing.pricing.enterpriseName",
      price: 199,
      periodKey: "landing.pricing.perMonth",
      taglineKey: "landing.pricing.enterpriseTagline",
      featureKeys: [
        "landing.pricing.enterpriseF1",
        "landing.pricing.enterpriseF2",
        "landing.pricing.enterpriseF3",
        "landing.pricing.enterpriseF4",
        "landing.pricing.enterpriseF5",
        "landing.pricing.enterpriseF6",
      ],
      ctaKey: "landing.pricing.enterpriseCTA",
      href: "/register",
      highlight: false,
      badgeKey: null,
    },
  ];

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
            {t("landing.pricing.eyebrow")}
          </p>
          <h2
            id="pricing-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            {t("landing.pricing.title")}
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            {t("landing.pricing.subtitle")}
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => {
            const badge = plan.badgeKey ? t(plan.badgeKey) : null;
            return (
              <article
                key={plan.nameKey}
                className={`relative bg-white rounded-2xl border flex flex-col ${
                  plan.highlight
                    ? "border-orange-500 ring-2 ring-orange-500 shadow-2xl shadow-orange-100 scale-[1.02]"
                    : "border-slate-200 shadow-sm"
                }`}
              >
                {badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      <Zap className="h-3 w-3" />
                      {badge}
                    </span>
                  </div>
                )}

                <div className={`p-6 flex-1 flex flex-col ${badge ? "pt-7" : ""}`}>
                  <h3 className="font-bold text-lg text-slate-900">{t(plan.nameKey)}</h3>
                  <p className="text-slate-500 text-sm mb-4">{t(plan.taglineKey)}</p>

                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-6">
                    {plan.price === 0 ? (
                      <span className="text-3xl font-black text-slate-900">{t("landing.pricing.free")}</span>
                    ) : (
                      <>
                        <span className="text-3xl font-black text-slate-900">
                          ${plan.price}
                        </span>
                        <span className="text-slate-400 text-sm">{t(plan.periodKey)}</span>
                      </>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 flex-1 mb-8">
                    {plan.featureKeys.map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2.5 text-sm text-slate-600"
                      >
                        <Check
                          className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                            plan.highlight ? "text-orange-500" : "text-emerald-500"
                          }`}
                        />
                        {t(key)}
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
                    <Link href={plan.href}>{t(plan.ctaKey)}</Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom note */}
        <p className="text-center text-sm text-slate-500 mt-8">
          {t("landing.pricing.bottomNote")}
        </p>
      </div>
    </section>
  );
}
