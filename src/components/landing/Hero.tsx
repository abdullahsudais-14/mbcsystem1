"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Smartphone, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";

export function Hero() {
  const { t } = useLanguage();

  const STATS = [
    { value: t("landing.hero.stat1Value"), label: t("landing.hero.stat1Label") },
    { value: t("landing.hero.stat2Value"), label: t("landing.hero.stat2Label") },
    { value: t("landing.hero.stat3Value"), label: t("landing.hero.stat3Label") },
    { value: t("landing.hero.stat4Value"), label: t("landing.hero.stat4Label") },
  ];

  const TRUST = [
    t("landing.hero.trust1"),
    t("landing.hero.trust2"),
    t("landing.hero.trust3"),
    t("landing.hero.trust4"),
  ];

  return (
    <section
      className="relative pt-28 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
      aria-label="Hero — MBC System Construction ERP"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-slate-50 -z-10" />
      <div className="absolute -top-24 -right-24 w-[480px] h-[480px] bg-orange-100/60 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 -left-24 w-80 h-80 bg-slate-100/80 rounded-full blur-3xl -z-10" />

      <div className="max-w-5xl mx-auto text-center">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-4 py-1.5 rounded-full mb-8">
          🏗️ {t("landing.hero.badge")}
        </div>

        {/* H1 */}
        <h1 className="text-5xl md:text-[4.5rem] lg:text-[5rem] font-black text-slate-900 leading-[1.04] tracking-tight mb-7">
          {t("landing.hero.heading")}{" "}
          <span className="text-orange-500 relative">
            {t("landing.hero.headingHighlight")}
            <span className="absolute -bottom-1 left-0 right-0 h-1 bg-orange-200 rounded-full" />
          </span>{" "}
          {t("landing.hero.headingSuffix")}
        </h1>

        {/* Value proposition */}
        <p className="text-xl md:text-2xl text-slate-600 leading-relaxed mb-10 max-w-3xl mx-auto">
          {t("landing.hero.subtitle")}
        </p>

        {/* Trust checkmarks */}
        <ul
          className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-10"
          aria-label="Key capabilities"
        >
          {TRUST.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        {/* Primary CTA */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-4">
          <Button
            size="lg"
            asChild
            className="text-base h-13 px-10 shadow-lg shadow-orange-200/70 hover:shadow-orange-300/80 transition-shadow"
          >
            <Link href="/register">
              {t("landing.hero.cta1")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="text-base h-13 px-8">
            <a href="#how-it-works">{t("landing.hero.cta2")}</a>
          </Button>
        </div>
        <p className="text-sm text-slate-400 mb-16">
          {t("landing.hero.finePrint")}
        </p>

        {/* Social proof stat bar */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto"
          aria-label="Key statistics"
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="text-3xl font-black text-orange-500 leading-none mb-1">
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Trust signals row */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-green-400" />
            {t("landing.hero.trustSSL")}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-orange-400" />
            {t("landing.hero.trustGPS")}
          </span>
          <span className="flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5 text-blue-400" />
            {t("landing.hero.trustPWA")}
          </span>
        </div>
      </div>
    </section>
  );
}
