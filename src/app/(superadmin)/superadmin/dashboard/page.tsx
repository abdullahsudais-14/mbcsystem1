export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Building2, Users, DollarSign, TrendingUp, Activity,
  Clock, MapPin, CheckCircle2, AlertTriangle, Zap,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Tenant } from "@/types";

async function getPlatformOverview() {
  const supabase = await createAdminClient();
  const today    = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  const [
    tenants, profiles, activeSubs, trialTenants, paidTenants,
    employeeCount, attToday, locToday, newMonth,
  ] = await Promise.all([
    supabase.from("tenants").select("*").order("created_at", { ascending: false }).limit(8),
    supabase.from("profiles").select("id", { count: "exact" }),
    supabase.from("tenants").select("id", { count: "exact" }).eq("subscription_status", "active").neq("subscription_plan", "trial"),
    supabase.from("tenants").select("id", { count: "exact" }).eq("subscription_plan", "trial"),
    supabase.from("tenants").select("id", { count: "exact" }).neq("subscription_plan", "trial").eq("subscription_status", "active"),
    supabase.from("employees").select("id", { count: "exact" }).eq("status", "active"),
    supabase.from("attendance").select("status", { count: "exact" }).eq("date", today),
    supabase.from("employee_locations").select("id", { count: "exact" }).gte("recorded_at", today + "T00:00:00.000Z"),
    supabase.from("tenants").select("id", { count: "exact" }).gte("created_at", startOfMonth),
  ]);

  const presentToday = (attToday.data ?? []).filter((a) => ["present", "late"].includes(a.status)).length;

  return {
    recentTenants:   (tenants.data ?? []) as Tenant[],
    totalTenants:    (tenants.count ?? (tenants.data?.length ?? 0)),
    totalUsers:      profiles.count    ?? 0,
    activeSubscriptions: activeSubs.count ?? 0,
    trialTenants:    trialTenants.count ?? 0,
    paidTenants:     paidTenants.count  ?? 0,
    activeEmployees: employeeCount.count ?? 0,
    presentToday,
    attTotal:        attToday.count ?? 0,
    locPingsToday:   locToday.count ?? 0,
    newTenantsMonth: newMonth.count ?? 0,
    estMRR:          (paidTenants.count ?? 0) * 99,
  };
}

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

export default async function ManagementDashboard() {
  const d = await getPlatformOverview();

  const kpis = [
    { title: "Total Companies",   value: d.totalTenants,          subtitle: `${d.newTenantsMonth} new this month`, icon: Building2,   color: "bg-blue-100 text-blue-600"    },
    { title: "Total Users",       value: d.totalUsers,            subtitle: "Across all tenants",                  icon: Users,        color: "bg-slate-100 text-slate-600"  },
    { title: "Paid Subscribers",  value: d.activeSubscriptions,   subtitle: `Est. MRR $${d.estMRR.toLocaleString()}`, icon: DollarSign, color: "bg-green-100 text-green-600" },
    { title: "On Trial",          value: d.trialTenants,          subtitle: "Free trial period",                   icon: Clock,        color: "bg-amber-100 text-amber-600"  },
    { title: "Active Employees",  value: d.activeEmployees,       subtitle: "Registered workforce",                icon: Zap,          color: "bg-orange-100 text-orange-600"},
    { title: "Present Today",     value: d.presentToday,          subtitle: `of ${d.attTotal} attendance records`, icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600"},
    { title: "GPS Pings Today",   value: d.locPingsToday,         subtitle: "Location data points",                icon: MapPin,       color: "bg-cyan-100 text-cyan-600"    },
    { title: "Est. MRR",          value: `$${d.estMRR.toLocaleString()}`, subtitle: `${d.paidTenants} paid × $99`, icon: TrendingUp, color: "bg-purple-100 text-purple-600"},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Management &amp; Support Overview</h1>
        <p className="text-sm text-slate-500">
          Platform health, company registrations, and live usage at a glance
        </p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ title, value, subtitle, icon: Icon, color }) => (
          <Card key={title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium">{title}</p>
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
      <Card className={d.activeSubscriptions > 0 ? "border-emerald-100 bg-emerald-50" : "border-amber-100 bg-amber-50"}>
        <CardContent className="p-4 flex items-center gap-3">
          <Activity className={`h-5 w-5 flex-shrink-0 ${d.activeSubscriptions > 0 ? "text-emerald-500" : "text-amber-500"}`} />
          <div className="flex-1">
            <p className={`text-sm font-semibold ${d.activeSubscriptions > 0 ? "text-emerald-800" : "text-amber-800"}`}>
              Platform Status: {d.activeSubscriptions > 0 ? "Operational" : "No Paid Subscribers"}
            </p>
            <p className={`text-xs mt-0.5 ${d.activeSubscriptions > 0 ? "text-emerald-600" : "text-amber-600"}`}>
              {d.activeSubscriptions} paid companies · {d.trialTenants} on trial · {d.presentToday} employees present today
            </p>
          </div>
          <Badge className={d.activeSubscriptions > 0 ? "bg-emerald-100 text-emerald-700 border-0" : "bg-amber-100 text-amber-700 border-0"}>
            {d.activeSubscriptions > 0 ? "● Live" : "⚠ Review"}
          </Badge>
        </CardContent>
      </Card>

      {/* Recent companies */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-sm font-semibold text-slate-800">Recently Registered Companies</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Company</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Email</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Plan</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Status</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Registered</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Trial Ends</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {d.recentTenants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-sm text-slate-400">
                  No companies registered yet
                </TableCell>
              </TableRow>
            ) : d.recentTenants.map((t) => (
              <TableRow key={t.id} className="hover:bg-slate-50/60">
                <TableCell>
                  <div>
                    <p className="font-semibold text-sm text-slate-800">{t.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{t.slug}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-slate-600">{t.email}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PLAN_COLORS[t.subscription_plan] ?? "bg-gray-100 text-gray-700"}`}>
                    {t.subscription_plan}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={t.subscription_status === "active" ? "success" : "destructive"}
                    className="text-xs capitalize"
                  >
                    {t.subscription_status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(t.created_at)}</TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(t.trial_ends_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
