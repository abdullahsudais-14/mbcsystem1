"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Tenant } from "@/types";

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

interface TenantsClientProps {
  tenants: Tenant[];
}

export function TenantsClient({ tenants }: TenantsClientProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.tenants.title")}</h1>
        <p className="text-sm text-slate-500">
          {t("superadmin.tenants.registered", { n: tenants.length })}
        </p>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("superadmin.tenants.tableCompany")}</TableHead>
              <TableHead>{t("superadmin.tenants.tableEmail")}</TableHead>
              <TableHead>{t("superadmin.tenants.tablePlan")}</TableHead>
              <TableHead>{t("superadmin.tenants.tableStatus")}</TableHead>
              <TableHead>{t("superadmin.tenants.tableEmployees")}</TableHead>
              <TableHead>{t("superadmin.tenants.tableCreated")}</TableHead>
              <TableHead>{t("superadmin.tenants.tableTrialEnds")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.map((tenant) => (
              <TableRow key={tenant.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{tenant.name}</p>
                    <p className="text-xs text-slate-400">{tenant.slug}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{tenant.email}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${PLAN_COLORS[tenant.subscription_plan] ?? "bg-gray-100 text-gray-700"}`}>
                    {tenant.subscription_plan}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={tenant.subscription_status === "active" ? "success" : "destructive"}
                    className="text-xs capitalize"
                  >
                    {tenant.subscription_status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {tenant.max_employees === -1 ? t("superadmin.billing.unlimited") : tenant.max_employees}
                </TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(tenant.created_at)}</TableCell>
                <TableCell className="text-sm text-slate-500">{formatDate(tenant.trial_ends_at)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
