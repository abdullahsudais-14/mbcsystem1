export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { ActivityClient } from "@/components/superadmin/ActivityClient";

export default async function ActivityPage() {
  const supabase = await createAdminClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const today = new Date().toISOString().split("T")[0];

  const { data: logsRaw } = await supabase
    .from("activity_logs")
    .select("id, action, resource_type, created_at, tenant_id, user_id, ip_address, tenants(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  const attByDay: Array<{ date: string; present: number; absent: number; total: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];

    const { data } = await supabase
      .from("attendance")
      .select("status", { count: "exact" })
      .eq("date", dateStr);

    const present = (data ?? []).filter((a) => ["present", "late"].includes(a.status)).length;
    const absent  = (data ?? []).filter((a) => a.status === "absent").length;
    attByDay.push({ date: dateStr, present, absent, total: (data ?? []).length });
  }

  const { count: locCount }     = await supabase
    .from("employee_locations")
    .select("id", { count: "exact" })
    .gte("recorded_at", today + "T00:00:00.000Z");

  const { count: clockInCount } = await supabase
    .from("attendance")
    .select("id", { count: "exact" })
    .eq("date", today)
    .not("clock_in", "is", null);

  const { count: weekAtt }      = await supabase
    .from("attendance")
    .select("id", { count: "exact" })
    .gte("date", sevenDaysAgo);

  // Normalise logs for the client component (strip the joined tenant object)
  const logs = (logsRaw ?? []).map((log) => ({
    id:            log.id,
    action:        log.action,
    resource_type: log.resource_type ?? null,
    created_at:    log.created_at,
    ip_address:    log.ip_address ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tenantName:    (log.tenants as any)?.name ?? null,
  }));

  return (
    <ActivityClient
      clockInCount={clockInCount ?? 0}
      locCount={locCount ?? 0}
      weekAtt={weekAtt ?? 0}
      logsCount={logs.length}
      attByDay={attByDay}
      logs={logs}
    />
  );
}
