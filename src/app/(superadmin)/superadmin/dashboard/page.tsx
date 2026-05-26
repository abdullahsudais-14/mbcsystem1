export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/components/superadmin/DashboardClient";
import type { Tenant } from "@/types";

async function getPlatformOverview() {
  const supabase = await createAdminClient();
  const today       = new Date().toISOString().split("T")[0];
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
    recentTenants:       (tenants.data ?? []) as Tenant[],
    totalTenants:        tenants.count ?? (tenants.data?.length ?? 0),
    totalUsers:          profiles.count    ?? 0,
    activeSubscriptions: activeSubs.count  ?? 0,
    trialTenants:        trialTenants.count ?? 0,
    paidTenants:         paidTenants.count  ?? 0,
    activeEmployees:     employeeCount.count ?? 0,
    presentToday,
    attTotal:            attToday.count ?? 0,
    locPingsToday:       locToday.count ?? 0,
    newTenantsMonth:     newMonth.count ?? 0,
    estMRR:              (paidTenants.count ?? 0) * 99,
  };
}

export default async function ManagementDashboard() {
  const d = await getPlatformOverview();
  return <DashboardClient d={d} />;
}
