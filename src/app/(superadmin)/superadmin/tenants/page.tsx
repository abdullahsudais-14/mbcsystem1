export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { TenantsClient } from "@/components/superadmin/TenantsClient";
import type { Tenant } from "@/types";

export default async function TenantsPage() {
  const supabase = await createAdminClient();
  const { data: tenants } = await supabase
    .from("tenants")
    .select("*")
    .order("created_at", { ascending: false });

  return <TenantsClient tenants={(tenants ?? []) as Tenant[]} />;
}
