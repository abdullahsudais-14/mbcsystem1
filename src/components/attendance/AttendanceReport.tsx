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
import { formatDate, getStatusColor } from "@/lib/utils";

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
          <Label className="text-xs">From Date</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-8 w-36" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">To Date</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-8 w-36" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-8"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="present">Present</SelectItem>
            <SelectItem value="absent">Absent</SelectItem>
            <SelectItem value="late">Late</SelectItem>
            <SelectItem value="half_day">Half Day</SelectItem>
            <SelectItem value="leave">Leave</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Clock In</TableHead>
              <TableHead>Clock Out</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Overtime</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : records.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">No records found</TableCell></TableRow>
            ) : records.map((rec) => (
              <TableRow key={rec.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{rec.employees?.full_name || "—"}</p>
                    <p className="text-xs text-slate-400 font-mono">{rec.employees?.employee_code}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{formatDate(rec.date)}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(rec.status)}`}>
                    {rec.status.replace("_", " ")}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-500">
                  {rec.clock_in ? new Date(rec.clock_in).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                </TableCell>
                <TableCell className="text-sm text-slate-500">
                  {rec.clock_out ? new Date(rec.clock_out).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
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
