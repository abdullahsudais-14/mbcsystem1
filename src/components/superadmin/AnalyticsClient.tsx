"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2, Users, Activity, CreditCard,
  TrendingUp, UserCheck, BarChart2,
} from "lucide-react";

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

interface AnalyticsData {
  totalTenants: number;
  totalUsers: number;
  activeTenants: number;
  trialTenants: number;
  paidTenants: number;
  totalEmployees: number;
  newTenantsMonth: number;
  estMRR: number;
  planDist: Record<string, number>;
  roleDist: Record<string, number>;
  attTotal: number;
  attPresent: number;
  attAbsent: number;
}

export function AnalyticsClient({ d }: { d: AnalyticsData }) {
  const { t } = useLanguage();

  const kpis = [
    { labelKey: "superadmin.analytics.kpi.totalCompanies",  value: d.totalTenants,    icon: Building2,  color: "bg-blue-50 text-blue-600"     },
    { labelKey: "superadmin.analytics.kpi.totalUsers",      value: d.totalUsers,      icon: Users,      color: "bg-slate-50 text-slate-600"   },
    { labelKey: "superadmin.analytics.kpi.activeSubs",      value: d.activeTenants,   icon: UserCheck,  color: "bg-emerald-50 text-emerald-600" },
    { labelKey: "superadmin.analytics.kpi.onTrial",         value: d.trialTenants,    icon: Activity,   color: "bg-amber-50 text-amber-600"   },
    { labelKey: "superadmin.analytics.kpi.paidTenants",     value: d.paidTenants,     icon: CreditCard, color: "bg-green-50 text-green-600"   },
    { labelKey: "superadmin.analytics.kpi.totalEmployees",  value: d.totalEmployees,  icon: Users,      color: "bg-orange-50 text-orange-600" },
    { labelKey: "superadmin.analytics.kpi.newThisMonth",    value: d.newTenantsMonth, icon: TrendingUp, color: "bg-purple-50 text-purple-600" },
    { labelKey: "superadmin.analytics.kpi.estMrr",          value: `$${d.estMRR.toLocaleString()}`, icon: BarChart2, color: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.analytics.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.analytics.subtitle")}</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ labelKey, value, icon: Icon, color }) => (
          <Card key={labelKey}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{t(labelKey)}</p>
                  <p className="text-2xl font-bold mt-1 text-slate-900">{value}</p>
                </div>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Plan distribution */}
        <Card>
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm">{t("superadmin.analytics.planDist")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {Object.entries(d.planDist).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">{t("superadmin.analytics.noData")}</p>
            ) : (
              Object.entries(d.planDist).map(([plan, count]) => (
                <div key={plan} className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${PLAN_COLORS[plan] ?? "bg-gray-100 text-gray-700"}`}>
                    {plan}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-600 transition-all"
                        style={{ width: `${Math.round((count / d.totalTenants) * 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-700 w-6 text-right">{count}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* User role distribution */}
        <Card>
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm">{t("superadmin.analytics.userRoles")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {Object.entries(d.roleDist).map(([role, count]) => (
              <div key={role} className="flex items-center justify-between">
                <span className="text-sm capitalize text-slate-600 font-medium">
                  {role.replace("_", " ")}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-orange-400 transition-all"
                      style={{ width: `${d.totalUsers > 0 ? Math.round((count / d.totalUsers) * 100) : 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-700 w-6 text-right">{count}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 7-day attendance snapshot */}
        <Card>
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm">{t("superadmin.analytics.sevenDayAtt")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {[
              { labelKey: "superadmin.analytics.attTotalRecords", value: d.attTotal,   color: "bg-slate-400" },
              { labelKey: "superadmin.analytics.attPresent",      value: d.attPresent, color: "bg-emerald-500" },
              { labelKey: "superadmin.analytics.attAbsent",       value: d.attAbsent,  color: "bg-red-400" },
            ].map(({ labelKey, value, color }) => (
              <div key={labelKey} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  <span className="text-sm text-slate-600">{t(labelKey)}</span>
                </div>
                <span className="text-sm font-bold text-slate-800">{value.toLocaleString()}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[10px] text-slate-400">
                {t("superadmin.analytics.acrossActiveTenants", { n: d.activeTenants })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue estimate */}
      <Card className="border-emerald-100 bg-emerald-50">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-800">
                  {t("superadmin.analytics.estMrrTitle")}
                </p>
                <p className="text-xs text-emerald-600 mt-0.5">
                  {t("superadmin.analytics.paidTimesAmount", { n: d.paidTenants })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-emerald-700">${d.estMRR.toLocaleString()}</p>
              <p className="text-xs text-emerald-500 mt-0.5">{t("superadmin.analytics.estMrrLabel")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
