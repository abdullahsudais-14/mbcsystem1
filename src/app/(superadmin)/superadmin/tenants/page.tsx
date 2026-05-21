export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Tenant } from "@/types";

export default async function TenantsPage() {
  const supabase = await createAdminClient();
  const { data: tenants } = await supabase
    .from("tenants")
    .select("*")
    .order("created_at", { ascending: false });

  const planColors: Record<string, string> = {
    trial: "bg-blue-100 text-blue-700",
    starter: "bg-green-100 text-green-700",
    professional: "bg-purple-100 text-purple-700",
    enterprise: "bg-orange-100 text-orange-700",
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">All Tenants</h1>
        <p className="text-sm text-slate-500">{tenants?.length || 0} companies registered</p>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Trial Ends</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(tenants || []).map((tenant) => {
              const t = tenant as Tenant;
              return (
                <TableRow key={t.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{t.name}</p>
                      <p className="text-xs text-slate-400">{t.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{t.email}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${planColors[t.subscription_plan] || "bg-gray-100 text-gray-700"}`}>
                      {t.subscription_plan}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={t.subscription_status === "active" ? "success" : "destructive"} className="text-xs capitalize">
                      {t.subscription_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{t.max_employees === -1 ? "∞" : t.max_employees}</TableCell>
                  <TableCell className="text-sm text-slate-500">{formatDate(t.created_at)}</TableCell>
                  <TableCell className="text-sm text-slate-500">{formatDate(t.trial_ends_at)}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
