"use client";

import Link from "next/link";
import { Check, Zap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";

const PLANS = [
    {
      nameKey:     "landing.pricing.freeTrialName",
      price:       0,
      periodKey:   "landing.pricing.freeTrialPeriod",
      taglineKey:  "landing.pricing.freeTrialTagline",
      featureKeys: [
        "landing.pricing.freeTrialF1", "landing.pricing.freeTrialF2",
        "landing.pricing.freeTrialF3", "landing.pricing.freeTrialF4",
        "landing.pricing.freeTrialF5",
      ],
      ctaKey:    "landing.pricing.freeTrialCTA",
      href:      "/register",
      highlight: false,
      badgeKey:  null,
    },
    {
      nameKey:     "landing.pricing.starterName",
      price:       49,
      periodKey:   "landing.pricing.perMonth",
      taglineKey:  "landing.pricing.starterTagline",
      featureKeys: [
        "landing.pricing.starterF1", "landing.pricing.starterF2",
        "landing.pricing.starterF3", "landing.pricing.starterF4",
        "landing.pricing.starterF5", "landing.pricing.starterF6",
        "landing.pricing.starterF7",
      ],
      ctaKey:    "landing.pricing.starterCTA",
      href:      "/register",
      highlight: false,
      badgeKey:  null,
    },
    {
      nameKey:     "landing.pricing.professionalName",
      price:       99,
      periodKey:   "landing.pricing.perMonth",
      taglineKey:  "landing.pricing.professionalTagline",
      featureKeys: [
        "landing.pricing.professionalF1", "landing.pricing.professionalF2",
        "landing.pricing.professionalF3", "landing.pricing.professionalF4",
        "landing.pricing.professionalF5", "landing.pricing.professionalF6",
        "landing.pricing.professionalF7", "landing.pricing.professionalF8",
      ],
      ctaKey:    "landing.pricing.professionalCTA",
      href:      "/register",
      highlight: true,
      badgeKey:  "landing.pricing.professionalBadge",
    },
    {
      nameKey:     "landing.pricing.enterpriseName",
      price:       199,
      periodKey:   "landing.pricing.perMonth",
      taglineKey:  "landing.pricing.enterpriseTagline",
      featureKeys: [
        "landing.pricing.enterpriseF1", "landing.pricing.enterpriseF2",
        "landing.pricing.enterpriseF3", "landing.pricing.enterpriseF4",
        "landing.pricing.enterpriseF5", "landing.pricing.enterpriseF6",
      ],
      ctaKey:    "landing.pricing.enterpriseCTA",
      href:      "/register",
      highlight: false,
      badgeKey:  null,
    },
];

export function Pricing() {
  const { t } = useLanguage();

  return (
    <section
      id="pricing"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-white"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-6xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full mb-4">
            💰 {t("landing.pricing.eyebrow")}
          </div>
          <h2
            id="pricing-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            {t("landing.pricing.title")}
          </h2>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            {t("landing.pricing.subtitle")}
          </p>
        </div>

        {/* Plan cards — horizontal scroll on mobile, grid on md+ */}
        <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 overflow-x-auto pb-3 lg:overflow-visible lg:pb-0">
        <div className="flex gap-5 md:grid md:grid-cols-2 lg:grid-cols-4 w-max md:w-auto">
          {PLANS.map((plan) => {
            const badge = plan.badgeKey ? t(plan.badgeKey) : null;
            return (
              <article
                key={plan.nameKey}
                className={`relative bg-white rounded-2xl flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 flex-shrink-0 w-[270px] md:w-auto h-full ${
                  plan.highlight
                    ? "border-2 border-orange-500 shadow-2xl shadow-orange-100"
                    : "border border-slate-200 shadow-sm hover:shadow-md"
                }`}
              >
                {/* Top ribbon — reserves space for all cards so content aligns */}
                <div className={`text-[10px] font-bold text-center py-1.5 flex items-center justify-center gap-1 ${
                  badge
                    ? "bg-orange-500 text-white"
                    : "bg-transparent text-transparent select-none pointer-events-none"
                }`}>
                  {badge ? <><Zap className="h-3 w-3" />{badge}</> : "​"/* zero-width space — keeps height */}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  {/* Plan name */}
                  <h3 className="font-bold text-base text-slate-900 mb-0.5">{t(plan.nameKey)}</h3>
                  <p className="text-slate-400 text-xs mb-5">{t(plan.taglineKey)}</p>

                  {/* Price */}
                  <div className="mb-6 pb-6 border-b border-slate-100">
                    {plan.price === 0 ? (
                      <span className="text-3xl font-black text-slate-900">{t("landing.pricing.free")}</span>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-900">${plan.price}</span>
                        <span className="text-slate-400 text-sm">{t(plan.periodKey)}</span>
                      </div>
                    )}
                  </div>

                  {/* Features — flex-1 stretches this list so the button always sits at the bottom */}
                  <ul className="space-y-2.5 flex-1 mb-7">
                    {plan.featureKeys.map((key) => (
                      <li key={key} className="flex items-start gap-2.5 text-sm text-slate-600">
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
                    className={`w-full gap-1.5 ${plan.highlight ? "shadow-md shadow-orange-200" : ""}`}
                  >
                    <Link href={plan.href}>
                      {t(plan.ctaKey)}
                      {plan.highlight && <ArrowRight className="h-3.5 w-3.5" />}
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
        </div>

        {/* Bottom note */}
        <p className="text-center text-sm text-slate-400 mt-8">
          {t("landing.pricing.bottomNote")}
        </p>
      </div>
    </section>
  );
}
