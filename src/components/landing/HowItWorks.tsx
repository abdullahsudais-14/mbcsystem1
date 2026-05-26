"use client";

import Link from "next/link";
import { ArrowRight, UserPlus, MapPin, BarChart3, AlertCircle } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

/* ─── Pain Point mini-illustrations ─────────────────────────────── */
function AttendanceIllustration() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-3 shadow-sm mt-3">
      <p className="text-[9px] text-slate-400 mb-2 font-medium">Manual Attendance Sheet</p>
      <div className="space-y-1.5">
        {["Employee X — Site A — ?", "Employee Y — Site B — Late?", "Employee Z — Site C — Absent?"].map((row) => (
          <div key={row} className="flex items-center gap-2">
            <div className="flex-1 h-5 bg-slate-100 rounded text-[8px] text-slate-400 flex items-center px-2">{row}</div>
            <AlertCircle className="h-3 w-3 text-red-400 flex-shrink-0" />
          </div>
        ))}
      </div>
      <p className="text-[8px] text-red-500 mt-2 font-semibold">⚠ No location proof — attendance unverified</p>
    </div>
  );
}

function PayrollIllustration() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-3 shadow-sm mt-3">
      <p className="text-[9px] text-slate-400 mb-2 font-medium">Payments Due</p>
      <div className="space-y-1">
        {[
          { label: "3-Jul", amount: "$2,100", status: "overdue",  col: "text-red-500" },
          { label: "10-Jul", amount: "$3,400", status: "pending",  col: "text-amber-500" },
          { label: "17-Jul", amount: "$1,754", status: "upcoming", col: "text-slate-400" },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
            <span className="text-[8px] text-slate-500">{row.label}</span>
            <span className="text-[9px] font-bold text-slate-700">{row.amount}</span>
            <span className={`text-[7px] font-semibold ${row.col}`}>{row.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverviewIllustration() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-3 shadow-sm mt-3">
      <p className="text-[9px] text-slate-400 mb-2 font-medium">Business Overview</p>
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="3.8" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f97316" strokeWidth="3.8"
              strokeDasharray="60 40" strokeLinecap="round" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#10b981" strokeWidth="3.8"
              strokeDasharray="25 75" strokeDashoffset="-60" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[8px] font-bold text-slate-700">85%</span>
          </div>
        </div>
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-500" /><span className="text-[8px] text-slate-500">Attendance 60%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /><span className="text-[8px] text-slate-500">Projects 25%</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-200" /><span className="text-[8px] text-slate-500">Pending 15%</span></div>
        </div>
      </div>
    </div>
  );
}

/* ─── Component ───────────────────────────────────────────────────── */
export function HowItWorks() {
  const { t } = useLanguage();

  const PAIN_POINTS = [
    {
      number: "01",
      icon: UserPlus,
      titleKey: "landing.howItWorks.step1Title",
      descKey:  "landing.howItWorks.step1Desc",
      timeKey:  "landing.howItWorks.step1Time",
      illustration: <AttendanceIllustration />,
      accentColor: "bg-orange-500",
      accentLight: "bg-orange-50 text-orange-600 border-orange-100",
    },
    {
      number: "02",
      icon: MapPin,
      titleKey: "landing.howItWorks.step2Title",
      descKey:  "landing.howItWorks.step2Desc",
      timeKey:  "landing.howItWorks.step2Time",
      illustration: <PayrollIllustration />,
      accentColor: "bg-orange-500",
      accentLight: "bg-orange-50 text-orange-600 border-orange-100",
    },
    {
      number: "03",
      icon: BarChart3,
      titleKey: "landing.howItWorks.step3Title",
      descKey:  "landing.howItWorks.step3Desc",
      timeKey:  "landing.howItWorks.step3Time",
      illustration: <OverviewIllustration />,
      accentColor: "bg-orange-500",
      accentLight: "bg-orange-50 text-orange-600 border-orange-100",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-white"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full mb-4">
            🔧 {t("landing.howItWorks.eyebrow")}
          </div>
          <h2
            id="how-it-works-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-snug"
          >
            {t("landing.howItWorks.title")}
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            {t("landing.howItWorks.subtitle")}
          </p>
        </div>

        {/* Cards — horizontal scroll on mobile, grid on md+ */}
        <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 overflow-x-auto pb-3 md:overflow-visible md:pb-0">
        <div className="flex gap-6 md:grid md:grid-cols-3 w-max md:w-auto">
          {PAIN_POINTS.map(({ number, icon: Icon, titleKey, descKey, timeKey, illustration, accentColor, accentLight }) => (
            <article
              key={number}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group flex-shrink-0 w-[300px] md:w-auto"
            >
              {/* Icon + number */}
              <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 rounded-xl ${accentColor} flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-4xl font-black text-slate-100 select-none tabular-nums">{number}</span>
              </div>

              {/* Time badge */}
              <span className={`inline-block text-[10px] font-semibold border px-2.5 py-1 rounded-full mb-3 ${accentLight}`}>
                ⏱ {t(timeKey)}
              </span>

              <h3 className="text-base font-bold text-slate-900 mb-2 leading-snug">{t(titleKey)}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{t(descKey)}</p>

              {/* Illustration */}
              {illustration}
            </article>
          ))}
        </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors shadow-lg shadow-orange-500/25"
          >
            {t("landing.howItWorks.cta")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-sm text-slate-400 mt-3">{t("landing.howItWorks.finePrint")}</p>
        </div>
      </div>
    </section>
  );
}
