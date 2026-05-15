"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface DayStatus {
  date: string;
  status: string;
}

interface AttendanceCalendarProps {
  employeeId?: string;
}

export function AttendanceCalendar({ employeeId }: AttendanceCalendarProps) {
  const supabase = useSupabase();
  const { tenantId, profile } = useAuth();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [dayStatuses, setDayStatuses] = useState<Map<string, string>>(new Map());
  const [employees, setEmployees] = useState<Array<{ id: string; full_name: string }>>([]);
  const [selectedEmp, setSelectedEmp] = useState(employeeId || profile?.employee_id || "");

  useEffect(() => {
    if (!tenantId) return;
    supabase.from("employees").select("id,full_name").eq("tenant_id", tenantId).eq("status", "active")
      .then(({ data }) => { if (data) setEmployees(data); });
  }, [tenantId, supabase]);

  useEffect(() => {
    if (!tenantId || !selectedEmp) return;
    const from = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const to = `${year}-${String(month + 1).padStart(2, "0")}-${new Date(year, month + 1, 0).getDate()}`;

    supabase.from("attendance")
      .select("date,status")
      .eq("tenant_id", tenantId)
      .eq("employee_id", selectedEmp)
      .gte("date", from)
      .lte("date", to)
      .then(({ data }) => {
        const map = new Map<string, string>();
        data?.forEach((d) => map.set(d.date, d.status));
        setDayStatuses(map);
      });
  }, [tenantId, selectedEmp, year, month, supabase]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1);
  };

  const getStatusStyle = (status?: string) => {
    if (!status) return "bg-slate-100 text-slate-400";
    const styles: Record<string, string> = {
      present: "bg-green-500 text-white",
      absent: "bg-red-500 text-white",
      late: "bg-orange-400 text-white",
      half_day: "bg-yellow-400 text-white",
      holiday: "bg-blue-400 text-white",
      leave: "bg-purple-400 text-white",
    };
    return styles[status] || "bg-slate-200 text-slate-600";
  };

  const monthName = new Date(year, month).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Attendance Calendar</CardTitle>
        <div className="flex items-center gap-2 mt-2">
          <Select value={selectedEmp} onValueChange={setSelectedEmp}>
            <SelectTrigger className="flex-1"><SelectValue placeholder="Select employee" /></SelectTrigger>
            <SelectContent>
              {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.full_name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="font-semibold text-sm">{monthName}</span>
          <Button variant="ghost" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {[...Array(firstDayOfMonth)].map((_, i) => <div key={`empty-${i}`} />)}
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const status = dayStatuses.get(dateStr);
            const isToday = dateStr === new Date().toISOString().split("T")[0];
            return (
              <div
                key={day}
                className={cn(
                  "aspect-square flex items-center justify-center text-xs rounded-md font-medium cursor-default",
                  getStatusStyle(status),
                  isToday && !status && "ring-2 ring-orange-500"
                )}
                title={status ? `${status}` : "No record"}
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {[
            { label: "Present", color: "bg-green-500" },
            { label: "Absent", color: "bg-red-500" },
            { label: "Late", color: "bg-orange-400" },
            { label: "Half Day", color: "bg-yellow-400" },
            { label: "Leave", color: "bg-purple-400" },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded-sm ${color}`} />
              <span className="text-xs text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
