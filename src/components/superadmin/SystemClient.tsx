"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Settings, Shield, Database, Zap, AlertTriangle,
  CheckCircle2, Clock, TrendingUp, Globe, Info,
} from "lucide-react";

interface ExpiredTrial {
  id: string;
  name: string;
  trial_ends_at: string | null;
}

interface SystemClientProps {
  tenantCount: number;
  empCount: number;
  attCount: number;
  locCount: number;
  invoiceCount: number;
  expiredTrialsCount: number;
  expiredTrialsData: ExpiredTrial[];
  expiringSoonCount: number;
  expiringSoonNames: string;
}

export function SystemClient({
  tenantCount, empCount, attCount, locCount, invoiceCount,
  expiredTrialsCount, expiredTrialsData,
  expiringSoonCount, expiringSoonNames,
}: SystemClientProps) {
  const { t, locale } = useLanguage();

  const quickStats = [
    { labelKey: "superadmin.system.kpi.companies",  value: tenantCount,    icon: Globe    },
    { labelKey: "superadmin.system.kpi.employees",  value: empCount,       icon: Zap      },
    { labelKey: "superadmin.system.kpi.attRows",    value: attCount,       icon: Clock    },
    { labelKey: "superadmin.system.kpi.gpsPings",   value: locCount,       icon: Database },
    { labelKey: "superadmin.system.kpi.invoices",   value: invoiceCount,   icon: Shield   },
  ];

  const insights = [
    {
      type: "warning" as const,
      icon: AlertTriangle,
      titleKey: "superadmin.system.insights.expiredTitle",
      detail: t("superadmin.system.insights.expiredDetail", { n: expiredTrialsCount }),
      action: t("superadmin.system.insights.expiredAction"),
      show: expiredTrialsCount > 0,
    },
    {
      type: "info" as const,
      icon: Clock,
      titleKey: "superadmin.system.insights.expiringTitle",
      detail: t("superadmin.system.insights.expiringDetail", { n: expiringSoonCount, companies: expiringSoonNames || "none" }),
      action: t("superadmin.system.insights.expiringAction"),
      show: expiringSoonCount > 0,
    },
    {
      type: "success" as const,
      icon: CheckCircle2,
      titleKey: "superadmin.system.insights.dbHealthTitle",
      detail: t("superadmin.system.insights.dbHealthDetail", { att: attCount.toLocaleString(), loc: locCount.toLocaleString() }),
      action: t("superadmin.system.insights.dbHealthAction"),
      show: true,
    },
    {
      type: "info" as const,
      icon: TrendingUp,
      titleKey: "superadmin.system.insights.growthTitle",
      detail: t("superadmin.system.insights.growthDetail", { emp: empCount.toLocaleString(), tenants: tenantCount }),
      action: t("superadmin.system.insights.growthAction"),
      show: true,
    },
  ];

  const TYPE_STYLE = {
    warning: { bg: "bg-amber-50 border-amber-200",   icon: "text-amber-500",   badge: "bg-amber-100 text-amber-700",     badgeKey: "superadmin.system.badge.warning" },
    info:    { bg: "bg-blue-50 border-blue-200",     icon: "text-blue-500",    badge: "bg-blue-100 text-blue-700",       badgeKey: "superadmin.system.badge.info"    },
    success: { bg: "bg-emerald-50 border-emerald-200", icon: "text-emerald-500", badge: "bg-emerald-100 text-emerald-700", badgeKey: "superadmin.system.badge.ok"      },
  };

  const featureFlags = [
    { feature: "Employee OTP Registration",     status: "live",    note: "Via Supabase email OTP + invite link"         },
    { feature: "Referral / Invite Link System", status: "live",    note: "7-day token, auto-links to employee record"    },
    { feature: "Real-time Online Presence",     status: "live",    note: "Supabase Realtime channels, 5-min window"      },
    { feature: "GPS Location Tracking",         status: "live",    note: "60s intervals, offline queue, auto-sync"       },
    { feature: "Phone OTP (SMS)",               status: "config",  note: "Requires Twilio configured in Supabase"        },
    { feature: "Push Notifications",            status: "planned", note: "FCM integration — roadmap"                     },
    { feature: "Biometric Clock-in",            status: "planned", note: "WebAuthn — roadmap"                            },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.system.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.system.subtitle")}</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {quickStats.map(({ labelKey, value, icon: Icon }) => (
          <Card key={labelKey} className="border-slate-100">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Icon className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">{t(labelKey)}</p>
                <p className="text-lg font-bold text-slate-800">{value.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-500" />
          {t("superadmin.system.actionableInsights")}
        </h2>

        {insights.filter((i) => i.show).map((insight, idx) => {
          const style = TYPE_STYLE[insight.type];
          return (
            <Card key={idx} className={`border ${style.bg}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 flex-shrink-0 ${style.icon}`}>
                    <insight.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-800">{t(insight.titleKey)}</p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${style.badge}`}>
                        {t(style.badgeKey)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{insight.detail}</p>
                    <p className="text-xs text-slate-500 mt-1.5 font-medium">→ {insight.action}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Feature flags */}
      <Card className="border-slate-100">
        <CardHeader className="border-b border-slate-100 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Settings className="h-4 w-4 text-slate-500" />
            {t("superadmin.system.featureStatus")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          {featureFlags.map(({ feature, status, note }) => (
            <div key={feature} className="flex items-center justify-between gap-3 py-1">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700">{feature}</p>
                <p className="text-xs text-slate-400 mt-0.5">{note}</p>
              </div>
              <Badge className={
                status === "live"    ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]" :
                status === "config"  ? "bg-amber-50 text-amber-700 border-amber-200 text-[10px]" :
                                       "bg-slate-50 text-slate-500 border-slate-200 text-[10px]"
              }>
                {status === "live"
                  ? t("superadmin.system.featureLive")
                  : status === "config"
                  ? t("superadmin.system.featureConfig")
                  : t("superadmin.system.featurePlanned")}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Expired trials detail */}
      {expiredTrialsData.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2 border-b border-amber-200">
            <CardTitle className="text-sm text-amber-800 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> {t("superadmin.system.expiredTrialsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3">
            <div className="space-y-2">
              {expiredTrialsData.map((trial) => (
                <div key={trial.id} className="flex items-center justify-between py-1.5 border-b border-amber-100 last:border-0">
                  <p className="text-sm font-medium text-amber-800">{trial.name}</p>
                  <p className="text-xs text-amber-600">
                    {trial.trial_ends_at
                      ? t("superadmin.system.expiredOn", {
                          date: new Date(trial.trial_ends_at).toLocaleDateString(locale),
                        })
                      : "—"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
