"use client";

import Link from "next/link";
import { ArrowRight, Building2, HardHat, Users, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function CTA() {
  const { t } = useLanguage();

  return (
    <section
      className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50"
      aria-label="Call to action — Start Free Trial"
    >
      <div className="max-w-5xl mx-auto">
        {/* Card */}
        <div className="relative overflow-hidden bg-slate-900 rounded-3xl px-8 py-16 text-center shadow-2xl">
          {/* Decorative orbs */}
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/[0.02] rounded-full pointer-events-none" />

          <div className="relative">
            {/* Icon cluster */}
            <div className="flex justify-center gap-3 mb-8">
              {([HardHat, Building2, Users] as const).map((Icon) => (
                <div
                  key={Icon.displayName}
                  className="w-11 h-11 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center backdrop-blur-sm"
                >
                  <Icon className="h-5 w-5 text-orange-400" />
                </div>
              ))}
            </div>

            <h2 className="text-4xl md:text-5xl font-black text-white mb-5 leading-tight tracking-tight">
              <span className="block">{t("landing.cta.heading1")}</span>
              <span className="block text-orange-500">{t("landing.cta.heading2")}</span>
            </h2>

            <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              {t("landing.cta.subtitle")}
            </p>

            {/* CTA button */}
            <Link
              href="/register"
              className="inline-flex items-center gap-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-base px-10 py-4 rounded-xl transition-all shadow-xl shadow-orange-500/30 hover:shadow-orange-500/40 hover:-translate-y-0.5"
            >
              {t("landing.cta.button")}
              <ArrowRight className="h-5 w-5" />
            </Link>

            {/* Checks */}
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mt-8">
              {[t("landing.cta.check1"), t("landing.cta.check2"), t("landing.cta.check3"), t("landing.cta.check4")].map((check) => (
                <span key={check} className="flex items-center gap-1.5 text-sm text-slate-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  {check}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
