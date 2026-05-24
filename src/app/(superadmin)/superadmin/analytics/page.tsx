export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2, Users, Activity, CreditCard,
  TrendingUp, UserCheck, BarChart2, Globe,
} from "lucide-react";

async function getPlatformAnalytics() {
  const supabase = await createAdminClient();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    tenants, profiles, activeTenants, trialTenants,
    paidTenants, employees, attendance, newTenantsMonth,
  ] = await Promise.all([
    supabase.from("tenants").select("id, created_at, subscription_plan, subscription_status", { count: "exact" }),
    supabase.from("profiles").select("id, role, created_at", { count: "exact" }),
    supabase.from("tenants").select("id", { count: "exact" }).eq("subscription_status", "active"),
    supabase.from("tenants").select("id", { count: "exact" }).eq("subscription_plan", "trial"),
    supabase.from("tenants").select("id", { count: "exact" }).neq("subscription_plan", "trial").eq("subscription_status", "active"),
    supabase.from("employees").select("id, status", { count: "exact" }),
    supabase.from("attendance").select("id, date, status", { count: "exact" }).gte("date", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]),
    supabase.from("tenants").select("id", { count: "exact" }).gte("created_at", startOfMonth),
  ]);

  // Plan distribution
  const planDist: Record<string, number> = {};
  for (const t of (tenants.data ?? [])) {
    planDist[t.subscription_plan] = (planDist[t.subscription_plan] || 0) + 1;
  }

  // Role distribution
  const roleDist: Record<string, number> = {};
  for (const p of (profiles.data ?? [])) {
    roleDist[p.role] = (roleDist[p.role] || 0) + 1;
  }

  // Attendance stats (last 7 days)
  const attByStatus: Record<string, number> = {};
  for (const a of (attendance.data ?? [])) {
    attByStatus[a.status] = (attByStatus[a.status] || 0) + 1;
  }

  const estMRR = (paidTenants.count ?? 0) * 99;

  return {
    totalTenants:      tenants.count     ?? 0,
    totalUsers:        profiles.count    ?? 0,
    activeTenants:     activeTenants.count ?? 0,
    trialTenants:      trialTenants.count  ?? 0,
    paidTenants:       paidTenants.count   ?? 0,
    totalEmployees:    employees.count    ?? 0,
    activeEmployees:   (employees.data ?? []).filter((e) => e.status === "active").length,
    newTenantsMonth:   newTenantsMonth.count ?? 0,
    estMRR,
    planDist,
    roleDist,
    attTotal:          attendance.count   ?? 0,
    attPresent:        attByStatus["present"] ?? 0,
    attAbsent:         attByStatus["absent"]  ?? 0,
  };
}

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

export default async function PlatformAnalyticsPage() {
  const d = await getPlatformAnalytics();

  const kpis = [
    { label: "Total Companies",      value: d.totalTenants,     icon: Building2,  color: "bg-blue-50 text-blue-600"    },
    { label: "Total Users",          value: d.totalUsers,       icon: Users,      color: "bg-slate-50 text-slate-600"  },
    { label: "Active Subscriptions", value: d.activeTenants,    icon: UserCheck,  color: "bg-emerald-50 text-emerald-600" },
    { label: "On Trial",             value: d.trialTenants,     icon: Activity,   color: "bg-amber-50 text-amber-600"  },
    { label: "Paid Tenants",         value: d.paidTenants,      icon: CreditCard, color: "bg-green-50 text-green-600"  },
    { label: "Total Employees",      value: d.totalEmployees,   icon: Users,      color: "bg-orange-50 text-orange-600" },
    { label: "New This Month",       value: d.newTenantsMonth,  icon: TrendingUp, color: "bg-purple-50 text-purple-600" },
    { label: "Est. MRR",             value: `$${d.estMRR.toLocaleString()}`, icon: BarChart2, color: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Platform Analytics</h1>
        <p className="text-sm text-slate-500">Cross-tenant usage metrics and subscription health</p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{label}</p>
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
            <CardTitle className="text-sm">Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {Object.entries(d.planDist).length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No data</p>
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
            <CardTitle className="text-sm">User Roles</CardTitle>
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
            <CardTitle className="text-sm">7-Day Attendance Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {[
              { label: "Total Records", value: d.attTotal,   color: "bg-slate-400" },
              { label: "Present",       value: d.attPresent, color: "bg-emerald-500" },
              { label: "Absent",        value: d.attAbsent,  color: "bg-red-400" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  <span className="text-sm text-slate-600">{label}</span>
                </div>
                <span className="text-sm font-bold text-slate-800">{value.toLocaleString()}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[10px] text-slate-400">
                Across all {d.activeTenants} active tenants · Last 7 days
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
                <p className="text-sm font-semibold text-emerald-800">Estimated Monthly Recurring Revenue</p>
                <p className="text-xs text-emerald-600 mt-0.5">{d.paidTenants} paid tenants × $99/month average</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-emerald-700">${d.estMRR.toLocaleString()}</p>
              <p className="text-xs text-emerald-500 mt-0.5">est. MRR</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
