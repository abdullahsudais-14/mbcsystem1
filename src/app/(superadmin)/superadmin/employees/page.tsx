export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, UserCheck, UserX, Briefcase, Activity } from "lucide-react";

interface TenantEmpStats {
  tenant_id: string;
  tenant_name: string;
  plan: string;
  total: number;
  active: number;
  withPortal: number;
  presenceToday: number;
}

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

export default async function EmployeeAnalyticsPage() {
  const supabase = await createAdminClient();
  const today = new Date().toISOString().split("T")[0];

  // Fetch all employees with tenant info
  const { data: employees } = await supabase
    .from("employees")
    .select("id, tenant_id, status, profile_id, tenants(name, subscription_plan)");

  // Fetch today's attendance
  const { data: attendance } = await supabase
    .from("attendance")
    .select("employee_id, tenant_id, status")
    .eq("date", today)
    .in("status", ["present", "late"]);

  const presentSet = new Set((attendance ?? []).map((a) => a.employee_id));

  // Aggregate per tenant
  const statsMap: Record<string, TenantEmpStats> = {};
  for (const emp of (employees ?? [])) {
    const tid = emp.tenant_id;
    if (!tid) continue;
    if (!statsMap[tid]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = emp.tenants as any;
      statsMap[tid] = {
        tenant_id: tid,
        tenant_name: t?.name ?? "Unknown",
        plan: t?.subscription_plan ?? "trial",
        total: 0, active: 0, withPortal: 0, presenceToday: 0,
      };
    }
    statsMap[tid].total++;
    if (emp.status === "active") statsMap[tid].active++;
    if (emp.profile_id) statsMap[tid].withPortal++;
    if (presentSet.has(emp.id)) statsMap[tid].presenceToday++;
  }

  const rows = Object.values(statsMap).sort((a, b) => b.total - a.total);

  const totals = {
    total:     rows.reduce((s, r) => s + r.total, 0),
    active:    rows.reduce((s, r) => s + r.active, 0),
    portal:    rows.reduce((s, r) => s + r.withPortal, 0),
    today:     rows.reduce((s, r) => s + r.presenceToday, 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Employee Analytics</h1>
        <p className="text-sm text-slate-500">Platform-wide employee data across all registered companies</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Employees",      value: totals.total,  icon: Users,      color: "bg-slate-50 text-slate-600"  },
          { label: "Active Employees",     value: totals.active, icon: UserCheck,  color: "bg-emerald-50 text-emerald-600" },
          { label: "Portal Accounts",      value: totals.portal, icon: Briefcase,  color: "bg-blue-50 text-blue-600"    },
          { label: "Present Today",        value: totals.today,  icon: Activity,   color: "bg-orange-50 text-orange-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{label}</p>
                  <p className="text-2xl font-bold mt-1 text-slate-900">{value.toLocaleString()}</p>
                </div>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Per-company breakdown */}
      <Card>
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-sm">Per-Company Breakdown</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Company</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Plan</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Total</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Active</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Portal</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Present Today</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Portal %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-sm text-slate-400">No employee data found</TableCell>
              </TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.tenant_id} className="hover:bg-slate-50/60">
                <TableCell className="font-medium text-sm text-slate-800">{r.tenant_name}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PLAN_COLORS[r.plan] ?? "bg-gray-100 text-gray-700"}`}>
                    {r.plan}
                  </span>
                </TableCell>
                <TableCell className="text-right text-sm font-semibold text-slate-700">{r.total}</TableCell>
                <TableCell className="text-right text-sm text-emerald-600 font-medium">{r.active}</TableCell>
                <TableCell className="text-right text-sm text-blue-600 font-medium">{r.withPortal}</TableCell>
                <TableCell className="text-right">
                  <span className={`text-sm font-bold ${r.presenceToday > 0 ? "text-orange-600" : "text-slate-400"}`}>
                    {r.presenceToday}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${r.total > 0 ? Math.round((r.withPortal / r.total) * 100) : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-8 text-right">
                      {r.total > 0 ? Math.round((r.withPortal / r.total) * 100) : 0}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
