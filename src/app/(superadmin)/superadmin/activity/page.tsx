export const dynamic = "force-dynamic";

import { createAdminClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, Clock, Users, MapPin, BarChart2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function ActivityPage() {
  const supabase = await createAdminClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const today = new Date().toISOString().split("T")[0];

  // Activity logs (last 50 across all tenants)
  const { data: logs } = await supabase
    .from("activity_logs")
    .select("id, action, resource_type, created_at, tenant_id, user_id, ip_address, tenants(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  // Attendance summary by day (platform-wide)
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

  // Employee location count today
  const { count: locCount } = await supabase
    .from("employee_locations")
    .select("id", { count: "exact" })
    .gte("recorded_at", new Date().toISOString().split("T")[0] + "T00:00:00.000Z");

  // Clock-in count today
  const { count: clockInCount } = await supabase
    .from("attendance")
    .select("id", { count: "exact" })
    .eq("date", today)
    .not("clock_in", "is", null);

  // Total attendance this week
  const { count: weekAtt } = await supabase
    .from("attendance")
    .select("id", { count: "exact" })
    .gte("date", sevenDaysAgo);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Activity &amp; Usage</h1>
        <p className="text-sm text-slate-500">Platform-wide activity tracking and usage analytics</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Clock-ins Today",   value: clockInCount  ?? 0, icon: Clock,    color: "bg-emerald-50 text-emerald-600" },
          { label: "GPS Pings Today",   value: locCount      ?? 0, icon: MapPin,   color: "bg-blue-50 text-blue-600"    },
          { label: "Attendance (7d)",   value: weekAtt       ?? 0, icon: Users,    color: "bg-orange-50 text-orange-600" },
          { label: "Activity Logs",     value: logs?.length  ?? 0, icon: BarChart2,color: "bg-purple-50 text-purple-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">{label}</p>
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

      {/* 7-day attendance trend (platform-wide) */}
      <Card>
        <CardHeader className="pb-2 border-b border-slate-100">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-orange-500" />
            Platform-Wide Attendance — Last 7 Days
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Date</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Records</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Present</TableHead>
              <TableHead className="text-right text-xs font-semibold text-slate-400 uppercase">Absent</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Presence Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attByDay.map((row) => {
              const rate = row.total > 0 ? Math.round((row.present / row.total) * 100) : 0;
              return (
                <TableRow key={row.date} className="hover:bg-slate-50/60">
                  <TableCell className="text-sm font-medium text-slate-700">
                    {new Date(row.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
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
            Recent Activity Log
          </CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Time</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Action</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Resource</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">Company</TableHead>
              <TableHead className="text-xs font-semibold text-slate-400 uppercase">IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(logs ?? []).length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-sm text-slate-400">
                  No activity logs recorded yet
                </TableCell>
              </TableRow>
            ) : (logs ?? []).map((log) => (
              <TableRow key={log.id} className="hover:bg-slate-50/60">
                <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-600 capitalize">{log.resource_type ?? "—"}</TableCell>
                <TableCell className="text-xs text-slate-600">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(log.tenants as any)?.name ?? <span className="text-slate-400">—</span>}
                </TableCell>
                <TableCell className="text-xs font-mono text-slate-400">{log.ip_address ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
