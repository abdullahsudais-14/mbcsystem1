"use client";

import { useLanguage } from "@/hooks/useLanguage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, Clock, Users, MapPin, BarChart2 } from "lucide-react";

const ACTION_COLOR: Record<string, string> = {
  create: "bg-emerald-50 text-emerald-700",
  update: "bg-blue-50 text-blue-700",
  delete: "bg-red-50 text-red-700",
  login:  "bg-purple-50 text-purple-700",
};

function getActionColor(action: string) {
  const key = Object.keys(ACTION_COLOR).find((k) => action.toLowerCase().includes(k));
  return key ? ACTION_COLOR[key] : "bg-slate-50 text-slate-600";
}

interface AttByDay {
  date: string;
  present: number;
  absent: number;
  total: number;
}

interface ActivityLog {
  id: string;
  action: string;
  resource_type: string | null;
  created_at: string;
  ip_address: string | null;
  tenantName: string | null;
}

interface ActivityClientProps {
  clockInCount: number;
  locCount: number;
  weekAtt: number;
  logsCount: number;
  attByDay: AttByDay[];
  logs: ActivityLog[];
}

export function ActivityClient({
  clockInCount, locCount, weekAtt, logsCount, attByDay, logs,
}: ActivityClientProps) {
  const { t, locale } = useLanguage();

  const kpis = [
    { labelKey: "superadmin.activity.kpi.clockInsToday", value: clockInCount, icon: Clock,    color: "bg-emerald-50 text-emerald-600" },
    { labelKey: "superadmin.activity.kpi.gpsPingsToday", value: locCount,     icon: MapPin,   color: "bg-blue-50 text-blue-600"       },
    { labelKey: "superadmin.activity.kpi.attendance7d",  value: weekAtt,      icon: Users,    color: "bg-orange-50 text-orange-600"   },
    { labelKey: "superadmin.activity.kpi.activityLogs",  value: logsCount,    icon: BarChart2,color: "bg-purple-50 text-purple-600"   },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t("superadmin.activity.title")}</h1>
        <p className="text-sm text-slate-500">{t("superadmin.activity.subtitle")}</p>
      </div>

      {/* Summary cards */}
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

      {/* 7-day attendance trend */}
      <Card>
        <CardHeader className="pb-2 border-b border-slate-100">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-orange-500" />
            {t("superadmin.activity.platformAttTitle")}
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableDate")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableRecords")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tablePresent")}</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableAbsent")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tablePresenceRate")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attByDay.map((row) => {
              const rate = row.total > 0 ? Math.round((row.present / row.total) * 100) : 0;
              return (
                <TableRow key={row.date} className="hover:bg-slate-50/60">
                  <TableCell className="text-sm font-medium text-slate-700">
                    {new Date(row.date).toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" })}
                  </TableCell>
                  <TableCell className="text-right text-sm text-slate-600">{row.total}</TableCell>
                  <TableCell className="text-right text-sm font-semibold text-emerald-600">{row.present}</TableCell>
                  <TableCell className="text-right text-sm text-red-500">{row.absent}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden max-w-[80px]">
                        <div
                          className={`h-full rounded-full transition-all ${rate >= 70 ? "bg-emerald-500" : rate >= 50 ? "bg-yellow-500" : "bg-red-400"}`}
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <span className={`text-xs font-semibold ${rate >= 70 ? "text-emerald-600" : rate >= 50 ? "text-yellow-600" : "text-red-500"}`}>
                        {rate}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Recent activity logs */}
      <Card>
        <CardHeader className="pb-2 border-b border-slate-100">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-purple-500" />
            {t("superadmin.activity.recentActivityLog")}
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableTime")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableAction")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableResource")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableCompany")}</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">{t("superadmin.activity.tableIp")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-sm text-slate-400">
                  {t("superadmin.activity.noLogs")}
                </TableCell>
              </TableRow>
            ) : logs.map((log) => (
              <TableRow key={log.id} className="hover:bg-slate-50/60">
                <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString(locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-600 capitalize">{log.resource_type ?? "—"}</TableCell>
                <TableCell className="text-xs text-slate-600">{log.tenantName ?? <span className="text-slate-400">—</span>}</TableCell>
                <TableCell className="text-xs font-mono text-slate-400">{log.ip_address ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
