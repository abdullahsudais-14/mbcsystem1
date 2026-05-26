"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Building2, Users, DollarSign, TrendingUp, Activity,
  Clock, MapPin, CheckCircle2, AlertTriangle, Zap,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Tenant } from "@/types";

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

interface DashboardData {
  recentTenants: Tenant[];
  totalTenants: number;
  totalUsers: number;
  activeSubscriptions: number;
  trialTenants: number;
  paidTenants: number;
  activeEmployees: number;
  presentToday: number;
  attTotal: number;
  locPingsToday: number;
  newTenantsMonth: number;
  estMRR: number;
}

export function DashboardClient({ d }: { d: DashboardData }) {
  const { t } = useLanguage();

  const kpis = [
    {
      titleKey: "superadmin.dashboard.kpi.totalCompanies",
      value: d.totalTenants,
      subtitle: t("superadmin.dashboard.kpi.newThisMonth", { n: d.newTenantsMonth }),
      icon: Building2,
      color: "bg-blue-100 text-blue-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.totalUsers",
      value: d.totalUsers,
      subtitle: t("superadmin.dashboard.kpi.acrossAllTenants"),
      icon: Users,
      color: "bg-slate-100 text-slate-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.paidSubscribers",
      value: d.activeSubscriptions,
      subtitle: t("superadmin.dashboard.kpi.estMrrShort", { n: d.estMRR.toLocaleString() }),
      icon: DollarSign,
      color: "bg-green-100 text-green-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.onTrial",
      value: d.trialTenants,
      subtitle: t("superadmin.dashboard.kpi.freeTrialPeriod"),
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.activeEmployees",
      value: d.activeEmployees,
      subtitle: t("superadmin.dashboard.kpi.registeredWorkforce"),
      icon: Zap,
      color: "bg-orange-100 text-orange-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.presentToday",
      value: d.presentToday,
      subtitle: t("superadmin.dashboard.kpi.ofAttendance", { n: d.attTotal }),
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.gpsPingsToday",
      value: d.locPingsToday,
      subtitle: t("superadmin.dashboard.kpi.locationPoints"),
      icon: MapPin,
      color: "bg-cyan-100 text-cyan-600",
    },
    {
      titleKey: "superadmin.dashboard.kpi.estMrr",
      value: `$${d.estMRR.toLocaleString()}`,
      subtitle: t("superadmin.dashboard.kpi.paidTimes99", { n: d.paidTenants }),
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const isOperational = d.activeSubscriptions > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.dashboard.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.dashboard.subtitle")}</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ titleKey, value, subtitle, icon: Icon, color }) => (
          <Card key={titleKey}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium">{t(titleKey)}</p>
                  <p className="text-2xl font-bold mt-1 text-slate-900">{value}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ml-2 ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick health banner */}
      <Card className={isOperational ? "border-emerald-100 bg-emerald-50" : "border-amber-100 bg-amber-50"}>
        <CardContent className="p-4 flex items-center gap-3">
          <Activity className={`h-5 w-5 flex-shrink-0 ${isOperational ? "text-emerald-500" : "text-amber-500"}`} />
          <div className="flex-1">
            <p className={`text-sm font-semibold ${isOperational ? "text-emerald-800" : "text-amber-800"}`}>
              {isOperational
                ? t("superadmin.dashboard.statusOperational")
                : t("superadmin.dashboard.statusNoSubs")}
            </p>
            <p className={`text-xs mt-0.5 ${isOperational ? "text-emerald-600" : "text-amber-600"}`}>
              {t("superadmin.dashboard.statusDetail", {
                paid: d.activeSubscriptions,
                trial: d.trialTenants,
                present: d.presentToday,
              })}
            </p>
          </div>
          <Badge className={isOperational
            ? "bg-emerald-100 text-emerald-700 border-0"
            : "bg-amber-100 text-amber-700 border-0"
          }>
            {isOperational ? t("superadmin.dashboard.live") : t("superadmin.dashboard.review")}
          </Badge>
        </CardContent>
      </Card>

      {/* Recent companies */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-sm font-semibold text-slate-800">
            {t("superadmin.dashboard.recentCompanies")}
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tableCompany")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tableEmail")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tablePlan")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tableStatus")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tableRegistered")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.dashboard.tableTrialEnds")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {d.recentTenants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-sm text-slate-400">
                  {t("superadmin.dashboard.noCompanies")}
                </TableCell>
              </TableRow>
            ) : d.recentTenants.map((tenant) => (
              <TableRow key={tenant.id} className="hover:bg-slate-50/60">
                <TableCell>
                  <div>
                    <p className="font-semibold text-sm text-slate-800">{tenant.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{tenant.slug}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-600">{tenant.email}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PLAN_COLORS[tenant.subscription_plan] ?? "bg-gray-100 text-gray-700"}`}>
                    {tenant.subscription_plan}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={tenant.subscription_status === "active" ? "success" : "destructive"}
                    className="text-xs capitalize"
                  >
                    {tenant.subscription_status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(tenant.created_at)}</TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(tenant.trial_ends_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
