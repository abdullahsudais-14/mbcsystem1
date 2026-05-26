"use client";

import { useEffect, useState } from "react";
import { Download, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { formatDate, getStatusColor } from "@/lib/utils";
import { useTenantSettings } from "@/hooks/useTenantSettings";

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  clock_in: string | null;
  clock_out: string | null;
  working_hours: number | null;
  overtime_hours: number;
  employees: { full_name: string; employee_code: string } | null;
}

export function AttendanceReport() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { fmtDate, fmtTime } = useTenantSettings();
  const { t } = useLanguage();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split("T")[0];
  });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0]);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!tenantId) return;
    setLoading(true);
    const fetch = async () => {
      let query = supabase
        .from("attendance")
        .select("id,date,status,clock_in,clock_out,working_hours,overtime_hours,employees(full_name,employee_code)")
        .eq("tenant_id", tenantId)
        .gte("date", dateFrom)
        .lte("date", dateTo)
        .order("date", { ascending: false })
        .limit(100);

      if (statusFilter !== "all") query = query.eq("status", statusFilter as "present" | "absent" | "half_day" | "late" | "holiday" | "leave");

      const { data } = await query;
      setRecords((data || []) as unknown as AttendanceRecord[]);
      setLoading(false);
    };
    fetch();
  }, [tenantId, dateFrom, dateTo, statusFilter, supabase]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1">
          <Label className="text-xs">{t("reports.from")}</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-8 w-36" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("reports.to")}</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-8 w-36" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-8"><SelectValue placeholder={t("common.status")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            <SelectItem value="present">{t("attendance.present")}</SelectItem>
            <SelectItem value="absent">{t("attendance.absent")}</SelectItem>
            <SelectItem value="late">{t("attendance.late")}</SelectItem>
            <SelectItem value="half_day">{t("attendance.halfDay")}</SelectItem>
            <SelectItem value="leave">{t("attendance.onLeave")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("employees.employee")}</TableHead>
              <TableHead>{t("common.date")}</TableHead>
              <TableHead>{t("common.status")}</TableHead>
              <TableHead>{t("attendance.checkIn")}</TableHead>
              <TableHead>{t("attendance.checkOut")}</TableHead>
              <TableHead>{t("attendance.hours")}</TableHead>
              <TableHead>{t("attendance.overtime")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">{t("common.loading")}</TableCell></TableRow>
            ) : records.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">{t("common.noData")}</TableCell></TableRow>
            ) : records.map((rec) => (
              <TableRow key={rec.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{rec.employees?.full_name || "—"}</p>
                    <p className="text-xs text-slate-400 font-mono">{rec.employees?.employee_code}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{fmtDate(rec.date)}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(rec.status)}`}>
                    {rec.status.replace("_", " ")}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-500">
                  {fmtTime(rec.clock_in)}
                </TableCell>
                <TableCell className="text-sm text-slate-500">
                  {fmtTime(rec.clock_out)}
                </TableCell>
                <TableCell className="text-sm">{rec.working_hours ? `${rec.working_hours}h` : "—"}</TableCell>
                <TableCell className="text-sm">
                  {rec.overtime_hours > 0 ? <Badge variant="warning" className="text-xs">{rec.overtime_hours}h</Badge> : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
