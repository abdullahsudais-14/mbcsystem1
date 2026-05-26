"use client";

import {
  Clock,
  DollarSign,
  Package,
  ShoppingCart,
  FileText,
  FolderOpen,
  Users,
  BarChart3,
  MapPin,
  Smartphone,
  Warehouse,
  MonitorSmartphone,
} from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

export function Features() {
  const { t } = useLanguage();

  const GROUPS = [
    {
      labelKey: "landing.features.group1",
      color: "text-orange-600 bg-orange-50 border-orange-100",
      dotColor: "bg-orange-500",
      features: [
        { icon: Clock,            titleKey: "landing.features.f1Title", descKey: "landing.features.f1Desc", badgeKey: "landing.features.f1Badge" },
        { icon: Users,            titleKey: "landing.features.f2Title", descKey: "landing.features.f2Desc", badgeKey: null },
        { icon: MapPin,           titleKey: "landing.features.f3Title", descKey: "landing.features.f3Desc", badgeKey: null },
        { icon: MonitorSmartphone,titleKey: "landing.features.f4Title", descKey: "landing.features.f4Desc", badgeKey: null },
      ],
    },
    {
      labelKey: "landing.features.group2",
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      dotColor: "bg-emerald-500",
      features: [
        { icon: DollarSign, titleKey: "landing.features.f5Title", descKey: "landing.features.f5Desc", badgeKey: "landing.features.f5Badge" },
        { icon: FileText,   titleKey: "landing.features.f6Title", descKey: "landing.features.f6Desc", badgeKey: null },
        { icon: BarChart3,  titleKey: "landing.features.f7Title", descKey: "landing.features.f7Desc", badgeKey: null },
      ],
    },
    {
      labelKey: "landing.features.group3",
      color: "text-violet-600 bg-violet-50 border-violet-100",
      dotColor: "bg-violet-500",
      features: [
        { icon: FolderOpen,  titleKey: "landing.features.f8Title",  descKey: "landing.features.f8Desc",  badgeKey: null },
        { icon: Package,     titleKey: "landing.features.f9Title",  descKey: "landing.features.f9Desc",  badgeKey: null },
        { icon: ShoppingCart,titleKey: "landing.features.f10Title", descKey: "landing.features.f10Desc", badgeKey: null },
        { icon: Warehouse,   titleKey: "landing.features.f11Title", descKey: "landing.features.f11Desc", badgeKey: null },
        { icon: Smartphone,  titleKey: "landing.features.f12Title", descKey: "landing.features.f12Desc", badgeKey: "landing.features.f12Badge" },
      ],
    },
  ];

  return (
    <section
      id="features"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-white"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-orange-600 uppercase tracking-widest mb-3">
            {t("landing.features.eyebrow")}
          </p>
          <h2
            id="features-heading"
            className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
          >
            {t("landing.features.title")}
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t("landing.features.subtitle")}
          </p>
        </div>

        {/* Feature groups */}
        <div className="space-y-16">
          {GROUPS.map((group) => (
            <div key={group.labelKey}>
              {/* Group label */}
              <div className="flex items-center gap-3 mb-6">
                <span className={`w-2.5 h-2.5 rounded-full ${group.dotColor}`} />
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                  {t(group.labelKey)}
                </h3>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              {/* Cards */}
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${
                  group.features.length === 3 ? "3" : "4"
                } gap-5`}
              >
                {group.features.map(({ icon: Icon, titleKey, descKey, badgeKey }) => {
                  const title = t(titleKey);
                  const badge = badgeKey ? t(badgeKey) : null;
                  return (
                    <article
                      key={titleKey}
                      className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group relative"
                    >
                      {badge && (
                        <span className="absolute top-4 right-4 text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                          {badge}
                        </span>
                      )}
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 border ${group.color}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold text-slate-900 mb-2 text-[15px] leading-snug">
                        {title}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{t(descKey)}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
