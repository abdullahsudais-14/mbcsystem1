export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { SystemClient } from "@/components/superadmin/SystemClient";

export default async function SystemInsightsPage() {
  const supabase = await createAdminClient();
  const now = new Date();

  const [
    tenantCount, empCount, attCount, locCount, invoiceCount,
    expiredTrials, expiringSoon,
  ] = await Promise.all([
    supabase.from("tenants").select("id", { count: "exact" }),
    supabase.from("employees").select("id", { count: "exact" }),
    supabase.from("attendance").select("id", { count: "exact" }),
    supabase.from("employee_locations").select("id", { count: "exact" }),
    supabase.from("invoices").select("id", { count: "exact" }),
    supabase.from("tenants").select("id, name, trial_ends_at", { count: "exact" })
      .eq("subscription_plan", "trial")
      .lt("trial_ends_at", now.toISOString()),
    supabase.from("tenants").select("id, name, trial_ends_at")
      .eq("subscription_plan", "trial")
      .gte("trial_ends_at", now.toISOString())
      .lte("trial_ends_at", new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()),
  ]);

  return (
    <SystemClient
      tenantCount={tenantCount.count  ?? 0}
      empCount={empCount.count        ?? 0}
      attCount={attCount.count        ?? 0}
      locCount={locCount.count        ?? 0}
      invoiceCount={invoiceCount.count ?? 0}
      expiredTrialsCount={expiredTrials.count ?? 0}
      expiredTrialsData={(expiredTrials.data ?? []).map((t) => ({
        id:            t.id,
        name:          t.name,
        trial_ends_at: t.trial_ends_at ?? null,
      }))}
      expiringSoonCount={expiringSoon.data?.length ?? 0}
      expiringSoonNames={expiringSoon.data?.map((t) => t.name).join(", ") || ""}
    />
  );
}
