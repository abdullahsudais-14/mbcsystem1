"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Smartphone, Shield, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";

/* ─── Mini Dashboard Mockup ──────────────────────────────────────── */
function DashboardMockup() {
  return (
    <div className="relative w-full max-w-[580px] mx-auto">
      {/* Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-slate-400/10 rounded-3xl blur-2xl scale-105" />

      {/* Browser chrome */}
      <div className="relative bg-white rounded-2xl shadow-2xl shadow-slate-900/20 border border-slate-200/80 overflow-hidden">
        {/* Browser bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-white rounded-md h-6 border border-slate-200 flex items-center px-3">
            <span className="text-[10px] text-slate-400 font-mono">app.mbcsystem.com/dashboard</span>
          </div>
        </div>

        {/* Dashboard content */}
        <div className="flex h-[340px]">
          {/* Sidebar */}
          <div className="w-[110px] bg-slate-900 flex flex-col gap-1 p-3 flex-shrink-0">
            <div className="flex items-center gap-1.5 mb-3">
              <div className="w-5 h-5 bg-orange-500 rounded-md flex items-center justify-center flex-shrink-0">
                <div className="w-3 h-3 border-2 border-white rounded-sm" />
              </div>
              <span className="text-[9px] font-bold text-white">MBC System</span>
            </div>
            {["Dashboard","Employees","Attendance","Sites","Payroll","Inventory","Projects"].map((item, i) => (
              <div key={item} className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg ${i === 0 ? "bg-orange-500" : "hover:bg-slate-800"}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? "bg-white" : "bg-slate-600"}`} />
                <span className={`text-[8px] font-medium ${i === 0 ? "text-white" : "text-slate-400"}`}>{item}</span>
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 bg-slate-50 p-4 overflow-hidden">
            <p className="text-[10px] font-semibold text-slate-700 mb-3">Welcome back, Admin! 👋</p>

            {/* KPI row */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { label: "Present Today", value: "142", color: "text-emerald-600", bg: "bg-emerald-50", bar: "bg-emerald-500" },
                { label: "On Payroll",    value: "$48K",  color: "text-orange-600", bg: "bg-orange-50",  bar: "bg-orange-500" },
                { label: "Active Sites",  value: "7",    color: "text-blue-600",   bg: "bg-blue-50",    bar: "bg-blue-500"   },
              ].map((kpi) => (
                <div key={kpi.label} className={`${kpi.bg} rounded-xl p-2.5`}>
                  <p className="text-[8px] text-slate-500 mb-0.5">{kpi.label}</p>
                  <p className={`text-sm font-black ${kpi.color}`}>{kpi.value}</p>
                  <div className="w-full h-1 bg-white/60 rounded-full mt-1.5 overflow-hidden">
                    <div className={`h-full ${kpi.bar} rounded-full`} style={{ width: "72%" }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Chart placeholder */}
            <div className="bg-white rounded-xl p-3 mb-3 border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-semibold text-slate-700">Attendance vs Payroll</span>
                <span className="text-[8px] text-slate-400">Last 7 days</span>
              </div>
              <div className="flex items-end gap-1 h-14">
                {[65, 80, 72, 90, 85, 78, 95].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col gap-0.5 items-center">
                    <div className="w-full rounded-t-sm bg-orange-200 relative" style={{ height: `${h * 0.56}px` }}>
                      <div className="absolute bottom-0 left-0 right-0 bg-orange-500 rounded-t-sm" style={{ height: "40%" }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-1.5">
                <span className="flex items-center gap-1 text-[7px] text-slate-500"><span className="w-2 h-1 bg-orange-500 rounded inline-block" />Present</span>
                <span className="flex items-center gap-1 text-[7px] text-slate-500"><span className="w-2 h-1 bg-orange-200 rounded inline-block" />Payroll</span>
              </div>
            </div>

            {/* Recent activity */}
            <div className="bg-white rounded-xl p-2.5 border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-700 mb-2">Recent Attendance</p>
              {[
                { name: "Ahmad K.", site: "Site A", status: "Present", color: "text-emerald-600 bg-emerald-50" },
                { name: "Ali Hassan", site: "Site B", status: "Late",    color: "text-amber-600 bg-amber-50"   },
                { name: "Sara M.",   site: "Site C", status: "Present", color: "text-emerald-600 bg-emerald-50" },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-[7px] font-bold text-slate-600">{row.name[0]}</span>
                    </div>
                    <div>
                      <p className="text-[8px] font-medium text-slate-700">{row.name}</p>
                      <p className="text-[7px] text-slate-400">{row.site}</p>
                    </div>
                  </div>
                  <span className={`text-[7px] font-semibold px-1.5 py-0.5 rounded-full ${row.color}`}>{row.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating badges */}
      <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 flex items-center gap-2">
        <div className="w-7 h-7 bg-green-100 rounded-lg flex items-center justify-center">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-800">GPS Verified</p>
          <p className="text-[9px] text-slate-400">142 check-ins</p>
        </div>
      </div>

      <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 flex items-center gap-2">
        <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center">
          <span className="text-orange-600 font-black text-xs">$</span>
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-800">Payroll Ready</p>
          <p className="text-[9px] text-slate-400">Auto-calculated</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Partners Strip ──────────────────────────────────────────────── */
function PartnersStrip() {
  const BRANDS = ["Al-Rashid Co.", "BuildTech", "Gulf Construct", "PrimeSite", "TechBuild", "CivMax", "ProForce"];
  return (
    <div className="py-8 border-y border-slate-100 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-4">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest text-center mb-5">
          Trusted by 500+ contractors
        </p>
        {/* Horizontal scroll on all sizes */}
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-10 min-w-max px-2">
            {[...BRANDS, ...BRANDS].map((brand, i) => (
              <span key={i} className="text-sm font-bold text-slate-300 hover:text-slate-400 transition-colors whitespace-nowrap select-none">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Hero ────────────────────────────────────────────────────────── */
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
    <>
      <section
        className="relative pt-24 pb-6 px-4 sm:px-6 lg:px-8 overflow-hidden"
        aria-label="Hero — MBC System Construction ERP"
      >
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50/80 via-white to-slate-50 -z-10" />
        <div className="absolute -top-32 right-0 w-[600px] h-[600px] bg-orange-100/40 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 bg-slate-100/70 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center py-4 lg:min-h-[calc(100vh-6rem)] lg:py-16">

            {/* ── Left: text ── */}
            <div className="flex flex-col justify-center">
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-4 py-1.5 rounded-full mb-7 w-fit">
                🏗️ {t("landing.hero.badge")}
              </div>

              {/* H1 */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-black text-slate-900 leading-[1.1] tracking-tight mb-6">
                <span className="block">{t("landing.hero.heading")}</span>
                <span className="block">
                  <span className="relative inline-block">
                    <span className="text-orange-500">{t("landing.hero.headingHighlight")}</span>
                    <span className="absolute -bottom-1 left-0 right-0 h-[3px] bg-orange-200 rounded-full" />
                  </span>
                </span>
                <span className="block">{t("landing.hero.headingSuffix")}</span>
              </h1>

              {/* Subtitle */}
              <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
                {t("landing.hero.subtitle")}
              </p>

              {/* Trust checkmarks */}
              <ul className="flex flex-col sm:flex-row flex-wrap gap-x-6 gap-y-2.5 mb-9">
                {TRUST.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <Button
                  size="lg"
                  asChild
                  className="text-base h-12 px-8 shadow-lg shadow-orange-200/70 hover:shadow-orange-300/80 transition-shadow"
                >
                  <Link href="/register">
                    {t("landing.hero.cta1")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-base h-12 px-7 gap-2 border-slate-200 hover:border-slate-300">
                  <a href="#how-it-works">
                    <span className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Play className="h-3 w-3 text-slate-700 fill-slate-700 ml-0.5" />
                    </span>
                    {t("landing.hero.cta2")}
                  </a>
                </Button>
              </div>
              <p className="text-xs text-slate-400">{t("landing.hero.finePrint")}</p>

              {/* Trust signals */}
              <div className="flex flex-wrap items-center gap-5 mt-8 pt-7 border-t border-slate-100">
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Shield className="h-3.5 w-3.5 text-green-500" />
                  {t("landing.hero.trustSSL")}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-orange-500" />
                  {t("landing.hero.trustGPS")}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Smartphone className="h-3.5 w-3.5 text-blue-500" />
                  {t("landing.hero.trustPWA")}
                </span>
              </div>
            </div>

            {/* ── Right: dashboard mockup ── */}
            <div className="hidden lg:flex items-center justify-center">
              <DashboardMockup />
            </div>
          </div>

          {/* Stats strip — below the split */}
          <div className="grid grid-cols-2 gap-4 mt-4 lg:mt-0 pb-10">
            {STATS.slice(2).map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <div className="text-2xl sm:text-3xl font-black text-orange-500 leading-none mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners strip */}
      <PartnersStrip />
    </>
  );
}
