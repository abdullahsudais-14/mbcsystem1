export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { EmployeesClient } from "@/components/superadmin/EmployeesClient";

interface TenantEmpStats {
  tenant_id: string;
  tenant_name: string;
  plan: string;
  total: number;
  active: number;
  withPortal: number;
  presenceToday: number;
}

export default async function EmployeeAnalyticsPage() {
  const supabase = await createAdminClient();
  const today = new Date().toISOString().split("T")[0];

  const { data: employees } = await supabase
    .from("employees")
    .select("id, tenant_id, status, profile_id, tenants(name, subscription_plan)");

  const { data: attendance } = await supabase
    .from("attendance")
    .select("employee_id, tenant_id, status")
    .eq("date", today)
    .in("status", ["present", "late"]);

  const presentSet = new Set((attendance ?? []).map((a) => a.employee_id));

  const statsMap: Record<string, TenantEmpStats> = {};
  for (const emp of (employees ?? [])) {
    const tid = emp.tenant_id;
    if (!tid) continue;
    if (!statsMap[tid]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tenant = emp.tenants as any;
      statsMap[tid] = {
        tenant_id:     tid,
        tenant_name:   tenant?.name ?? "Unknown",
        plan:          tenant?.subscription_plan ?? "trial",
        total: 0, active: 0, withPortal: 0, presenceToday: 0,
      };
    }
    statsMap[tid].total++;
    if (emp.status === "active")   statsMap[tid].active++;
    if (emp.profile_id)            statsMap[tid].withPortal++;
    if (presentSet.has(emp.id))    statsMap[tid].presenceToday++;
  }

  const rows = Object.values(statsMap).sort((a, b) => b.total - a.total);

  const totals = {
    total:  rows.reduce((s, r) => s + r.total,         0),
    active: rows.reduce((s, r) => s + r.active,        0),
    portal: rows.reduce((s, r) => s + r.withPortal,    0),
    today:  rows.reduce((s, r) => s + r.presenceToday, 0),
  };

  return <EmployeesClient rows={rows} totals={totals} />;
}
