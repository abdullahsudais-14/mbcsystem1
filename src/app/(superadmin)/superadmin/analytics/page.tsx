export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { AnalyticsClient } from "@/components/superadmin/AnalyticsClient";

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

  const planDist: Record<string, number> = {};
  for (const t of (tenants.data ?? [])) {
    planDist[t.subscription_plan] = (planDist[t.subscription_plan] || 0) + 1;
  }

  const roleDist: Record<string, number> = {};
  for (const p of (profiles.data ?? [])) {
    roleDist[p.role] = (roleDist[p.role] || 0) + 1;
  }

  const attByStatus: Record<string, number> = {};
  for (const a of (attendance.data ?? [])) {
    attByStatus[a.status] = (attByStatus[a.status] || 0) + 1;
  }

  const estMRR = (paidTenants.count ?? 0) * 99;

  return {
    totalTenants:    tenants.count     ?? 0,
    totalUsers:      profiles.count    ?? 0,
    activeTenants:   activeTenants.count ?? 0,
    trialTenants:    trialTenants.count  ?? 0,
    paidTenants:     paidTenants.count   ?? 0,
    totalEmployees:  employees.count    ?? 0,
    newTenantsMonth: newTenantsMonth.count ?? 0,
    estMRR,
    planDist,
    roleDist,
    attTotal:        attendance.count   ?? 0,
    attPresent:      attByStatus["present"] ?? 0,
    attAbsent:       attByStatus["absent"]  ?? 0,
  };
}

export default async function PlatformAnalyticsPage() {
  const d = await getPlatformAnalytics();
  return <AnalyticsClient d={d} />;
}
