"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, UserCheck, Briefcase, Activity } from "lucide-react";

const PLAN_COLORS: Record<string, string> = {
  trial:        "bg-blue-100 text-blue-700",
  starter:      "bg-green-100 text-green-700",
  professional: "bg-purple-100 text-purple-700",
  enterprise:   "bg-orange-100 text-orange-700",
};

interface TenantEmpStats {
  tenant_id: string;
  tenant_name: string;
  plan: string;
  total: number;
  active: number;
  withPortal: number;
  presenceToday: number;
}

interface EmployeesClientProps {
  rows: TenantEmpStats[];
  totals: { total: number; active: number; portal: number; today: number };
}

export function EmployeesClient({ rows, totals }: EmployeesClientProps) {
  const { t } = useLanguage();

  const kpis = [
    { labelKey: "superadmin.employees.kpi.total",        value: totals.total,  icon: Users,      color: "bg-slate-50 text-slate-600"     },
    { labelKey: "superadmin.employees.kpi.active",       value: totals.active, icon: UserCheck,  color: "bg-emerald-50 text-emerald-600" },
    { labelKey: "superadmin.employees.kpi.portal",       value: totals.portal, icon: Briefcase,  color: "bg-blue-50 text-blue-600"       },
    { labelKey: "superadmin.employees.kpi.presentToday", value: totals.today,  icon: Activity,   color: "bg-orange-50 text-orange-600"   },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.employees.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.employees.subtitle")}</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ labelKey, value, icon: Icon, color }) => (
          <Card key={labelKey}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{t(labelKey)}</p>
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
          <CardTitle className="text-sm">{t("superadmin.employees.perCompany")}</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tableCompany")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tablePlan")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tableTotal")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tableActive")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tablePortal")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tablePresentToday")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.employees.tablePortalPct")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-sm text-slate-400">
                  {t("superadmin.employees.noData")}
                </TableCell>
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
