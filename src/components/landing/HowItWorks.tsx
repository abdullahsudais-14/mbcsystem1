"use client";

import Link from "next/link";
import { ArrowRight, UserPlus, MapPin, BarChart3 } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function HowItWorks() {
  const { t } = useLanguage();

  const STEPS = [
    {
      number: "01",
      icon: UserPlus,
      titleKey: "landing.howItWorks.step1Title",
      descKey:  "landing.howItWorks.step1Desc",
      timeKey:  "landing.howItWorks.step1Time",
    },
    {
      number: "02",
      icon: MapPin,
      titleKey: "landing.howItWorks.step2Title",
      descKey:  "landing.howItWorks.step2Desc",
      timeKey:  "landing.howItWorks.step2Time",
    },
    {
      number: "03",
      icon: BarChart3,
      titleKey: "landing.howItWorks.step3Title",
      descKey:  "landing.howItWorks.step3Desc",
      timeKey:  "landing.howItWorks.step3Time",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-orange-400 uppercase tracking-widest mb-3">
            {t("landing.howItWorks.eyebrow")}
          </p>
          <h2
            id="how-it-works-heading"
            className="text-3xl md:text-4xl font-bold text-white mb-4"
          >
            {t("landing.howItWorks.title")}
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            {t("landing.howItWorks.subtitle")}
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-10 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-orange-500/20 via-orange-500/60 to-orange-500/20" />

          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="relative bg-slate-800 rounded-2xl p-7 border border-slate-700 hover:border-orange-500/40 transition-colors group"
              >
                {/* Step number */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-4xl font-black text-slate-700 select-none">
                    {step.number}
                  </span>
                </div>

                {/* Time badge */}
                <span className="inline-block text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded-full mb-3">
                  ⏱ {t(step.timeKey)}
                </span>

                <h3 className="text-lg font-bold text-white mb-3">{t(step.titleKey)}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{t(step.descKey)}</p>

                {/* Arrow connector for mobile */}
                {idx < STEPS.length - 1 && (
                  <div className="md:hidden flex justify-center mt-6">
                    <ArrowRight className="h-5 w-5 text-orange-500 rotate-90" />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* CTA below */}
        <div className="text-center mt-12">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors shadow-lg shadow-orange-500/30"
          >
            {t("landing.howItWorks.cta")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-sm text-slate-500 mt-3">
            {t("landing.howItWorks.finePrint")}
          </p>
        </div>
      </div>
    </section>
  );
}
