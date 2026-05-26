"use client";

import {
  Clock, DollarSign, Package, ShoppingCart, FileText,
  FolderOpen, Users, BarChart3, MapPin, Smartphone,
  Warehouse, MonitorSmartphone, Check,
} from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

/* ─── Feature showcase illustrations ─────────────────────────────── */
function AttendanceMockup() {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-amber-50 rounded-3xl" />
      <div className="relative bg-white rounded-2xl shadow-xl border border-slate-100 p-5 m-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-800">GPS Attendance — Live</span>
          <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">● Live</span>
        </div>
        {/* Map placeholder */}
        <div className="bg-slate-100 rounded-xl h-28 mb-4 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 20px,#94a3b8 20px,#94a3b8 21px),repeating-linear-gradient(90deg,transparent,transparent 20px,#94a3b8 20px,#94a3b8 21px)" }}
          />
          {[
            { top: "25%", left: "30%", label: "Site A" },
            { top: "50%", left: "60%", label: "Site B" },
            { top: "65%", left: "25%", label: "Site C" },
          ].map((pin) => (
            <div key={pin.label} className="absolute" style={{ top: pin.top, left: pin.left }}>
              <div className="relative">
                <div className="w-7 h-7 bg-orange-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                  <MapPin className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded whitespace-nowrap">
                  {pin.label}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Present", value: "142", color: "text-emerald-600 bg-emerald-50" },
            { label: "Late", value: "8", color: "text-amber-600 bg-amber-50" },
            { label: "Absent", value: "12", color: "text-red-600 bg-red-50" },
          ].map((s) => (
            <div key={s.label} className={`${s.color} rounded-xl p-2.5 text-center`}>
              <p className="text-xs font-black">{s.value}</p>
              <p className="text-[9px] font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PayrollMockup() {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl" />
      <div className="relative bg-white rounded-2xl shadow-xl border border-slate-100 p-5 m-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-800">Payroll Calculator</span>
          <span className="text-xs bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-full">Auto</span>
        </div>
        <div className="space-y-2 mb-4">
          {[
            { name: "Ahmad Khan",  days: 26, rate: "$18",    total: "$468",    type: "Daily"   },
            { name: "Ali Hassan",  days: 30, rate: "$1,200", total: "$1,200",  type: "Monthly" },
            { name: "Sara Malik",  days: 24, rate: "$15",    total: "$360",    type: "Daily"   },
          ].map((emp) => (
            <div key={emp.name} className="flex items-center justify-between gap-2 py-2 border-b border-slate-50 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-700 truncate">{emp.name}</p>
                <p className="text-[8px] text-slate-400 truncate">{emp.type} · {emp.days}d · {emp.rate}</p>
              </div>
              <span className="text-xs font-black text-emerald-600 flex-shrink-0">{emp.total}</span>
            </div>
          ))}
        </div>
        <div className="bg-emerald-50 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-700">Total Payroll</span>
          <span className="text-lg font-black text-emerald-700">$2,028</span>
        </div>
      </div>
    </div>
  );
}

function ProjectMockup() {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-50 to-purple-50 rounded-3xl" />
      <div className="relative bg-white rounded-2xl shadow-xl border border-slate-100 p-5 m-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-800">Project Tracker</span>
          <span className="text-xs bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full">3 Active</span>
        </div>
        <div className="space-y-3">
          {[
            { name: "Tower Block A", progress: 72, color: "bg-orange-500",  status: "On Track" },
            { name: "Road Expansion", progress: 45, color: "bg-violet-500", status: "On Track" },
            { name: "Warehouse B",    progress: 91, color: "bg-emerald-500", status: "Near Complete" },
          ].map((p) => (
            <div key={p.name}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-700">{p.name}</span>
                <span className="text-xs text-slate-500">{p.progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${p.color} rounded-full transition-all`} style={{ width: `${p.progress}%` }} />
              </div>
              <p className="text-[9px] text-slate-400 mt-0.5">{p.status}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {[
            { label: "BOQ Items", value: "284" },
            { label: "Completed", value: "201" },
          ].map((s) => (
            <div key={s.label} className="bg-slate-50 rounded-xl p-2.5">
              <p className="text-[9px] text-slate-500">{s.label}</p>
              <p className="text-base font-black text-slate-800">{s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Module-level static data ────────────────────────────────────── */
const SHOWCASES = [
  {
    eyebrowKey:  "landing.features.group1",
    titleKey:    "landing.features.f1Title",
    descKey:     "landing.features.f1Desc",
    bulletKeys:  ["landing.features.f2Title", "landing.features.f3Title", "landing.features.f4Title"],
    Illustration: AttendanceMockup,
    imageLeft:   false,
    accentClass: "text-orange-600",
    badgeClass:  "bg-orange-50 text-orange-600 border-orange-100",
  },
  {
    eyebrowKey:  "landing.features.group2",
    titleKey:    "landing.features.f5Title",
    descKey:     "landing.features.f5Desc",
    bulletKeys:  ["landing.features.f6Title", "landing.features.f7Title"],
    Illustration: PayrollMockup,
    imageLeft:   true,
    accentClass: "text-emerald-600",
    badgeClass:  "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    eyebrowKey:  "landing.features.group3",
    titleKey:    "landing.features.f8Title",
    descKey:     "landing.features.f8Desc",
    bulletKeys:  ["landing.features.f9Title", "landing.features.f10Title", "landing.features.f11Title", "landing.features.f12Title"],
    Illustration: ProjectMockup,
    imageLeft:   false,
    accentClass: "text-violet-600",
    badgeClass:  "bg-violet-50 text-violet-600 border-violet-100",
  },
] as const;

const ALL_FEATURES = [
  { icon: Clock,             titleKey: "landing.features.f1Title",  descKey: "landing.features.f1Desc",  color: "bg-orange-50 text-orange-600 border-orange-100" },
  { icon: Users,             titleKey: "landing.features.f2Title",  descKey: "landing.features.f2Desc",  color: "bg-orange-50 text-orange-600 border-orange-100" },
  { icon: MapPin,            titleKey: "landing.features.f3Title",  descKey: "landing.features.f3Desc",  color: "bg-orange-50 text-orange-600 border-orange-100" },
  { icon: MonitorSmartphone, titleKey: "landing.features.f4Title",  descKey: "landing.features.f4Desc",  color: "bg-orange-50 text-orange-600 border-orange-100" },
  { icon: DollarSign,        titleKey: "landing.features.f5Title",  descKey: "landing.features.f5Desc",  color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
  { icon: FileText,          titleKey: "landing.features.f6Title",  descKey: "landing.features.f6Desc",  color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
  { icon: BarChart3,         titleKey: "landing.features.f7Title",  descKey: "landing.features.f7Desc",  color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
  { icon: FolderOpen,        titleKey: "landing.features.f8Title",  descKey: "landing.features.f8Desc",  color: "bg-violet-50 text-violet-600 border-violet-100" },
  { icon: Package,           titleKey: "landing.features.f9Title",  descKey: "landing.features.f9Desc",  color: "bg-violet-50 text-violet-600 border-violet-100" },
  { icon: ShoppingCart,      titleKey: "landing.features.f10Title", descKey: "landing.features.f10Desc", color: "bg-violet-50 text-violet-600 border-violet-100" },
  { icon: Warehouse,         titleKey: "landing.features.f11Title", descKey: "landing.features.f11Desc", color: "bg-violet-50 text-violet-600 border-violet-100" },
  { icon: Smartphone,        titleKey: "landing.features.f12Title", descKey: "landing.features.f12Desc", color: "bg-violet-50 text-violet-600 border-violet-100" },
];

/* ─── Component ───────────────────────────────────────────────────── */
export function Features() {
  const { t } = useLanguage();

  return (
    <section
      id="features"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto">

        {/* Section header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full mb-4">
            ⚡ {t("landing.features.eyebrow")}
          </div>
          <h2
            id="features-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            {t("landing.features.title")}
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            {t("landing.features.subtitle")}
          </p>
        </div>

        {/* Alternating showcase rows */}
        <div className="space-y-24 mb-24">
          {SHOWCASES.map(({ eyebrowKey, titleKey, descKey, bulletKeys, Illustration, imageLeft, accentClass, badgeClass }) => (
            <div
              key={titleKey}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center ${imageLeft ? "lg:flex lg:flex-row-reverse" : ""}`}
            >
              {/* Text */}
              <div>
                <div className={`inline-flex items-center text-xs font-bold border px-3 py-1.5 rounded-full mb-5 ${badgeClass}`}>
                  {t(eyebrowKey)}
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 leading-snug">
                  {t(titleKey)}
                </h3>
                <p className="text-slate-500 leading-relaxed mb-6">{t(descKey)}</p>
                <ul className="space-y-3">
                  {bulletKeys.map((key) => (
                    <li key={key} className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${badgeClass} border`}>
                        <Check className="h-3 w-3" />
                      </div>
                      <span className="text-sm text-slate-600 font-medium">{t(key)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Illustration */}
              <div className="rounded-3xl overflow-hidden">
                <Illustration />
              </div>
            </div>
          ))}
        </div>

        {/* Full feature grid */}
        <div className="text-center mb-10">
          <h3 className="text-xl font-bold text-slate-900 mb-2">Everything included in one platform</h3>
          <p className="text-slate-500 text-sm">No add-ons, no hidden modules — all features available on every plan</p>
        </div>

        {/* Horizontal scroll on mobile, grid on sm+ */}
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto pb-3 sm:overflow-visible sm:pb-0">
          <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-max sm:w-auto">
            {ALL_FEATURES.map(({ icon: Icon, titleKey, descKey, color }) => (
              <article
                key={titleKey}
                className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex-shrink-0 w-[200px] sm:w-auto"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-semibold text-slate-900 text-sm mb-1.5 leading-snug">{t(titleKey)}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{t(descKey)}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
