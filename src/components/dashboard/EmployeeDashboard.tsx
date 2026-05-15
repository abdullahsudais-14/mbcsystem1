"use client";

import { useEffect, useState } from "react";
import { Clock, Calendar, DollarSign, CheckCircle } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useAttendance } from "@/hooks/useAttendance";
import { formatDate, formatCurrency } from "@/lib/utils";

export function EmployeeDashboard() {
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();
  const { clockIn, clockOut, getTodayAttendance, loading } = useAttendance();
  const [todayAtt, setTodayAtt] = useState<{ id: string; clock_in: string | null; clock_out: string | null; status: string } | null>(null);
  const [monthStats, setMonthStats] = useState({ present: 0, absent: 0, netSalary: 0 });
  const [employeeId, setEmployeeId] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.employee_id || !tenantId) return;
    setEmployeeId(profile.employee_id);

    const fetch = async () => {
      const att = await getTodayAttendance(profile.employee_id!);
      setTodayAtt(att as { id: string; clock_in: string | null; clock_out: string | null; status: string } | null);

      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      const [attData, payData] = await Promise.all([
        supabase
          .from("attendance")
          .select("status")
          .eq("tenant_id", tenantId)
          .eq("employee_id", profile.employee_id!)
          .gte("date", `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`),
        supabase
          .from("payroll")
          .select("net_salary")
          .eq("tenant_id", tenantId)
          .eq("employee_id", profile.employee_id!)
          .eq("month", currentMonth)
          .eq("year", currentYear)
          .single(),
      ]);

      const present = attData.data?.filter((a) => a.status === "present" || a.status === "late").length || 0;
      const absent = attData.data?.filter((a) => a.status === "absent").length || 0;

      setMonthStats({
        present,
        absent,
        netSalary: payData.data?.net_salary || 0,
      });
    };
    fetch();
  }, [profile, tenantId, supabase, getTodayAttendance]);

  const handleClockIn = async () => {
    if (!employeeId) return;
    const att = await clockIn(employeeId);
    if (att) setTodayAtt(att as { id: string; clock_in: string | null; clock_out: string | null; status: string });
  };

  const handleClockOut = async () => {
    if (!todayAtt?.id) return;
    const att = await clockOut(todayAtt.id);
    if (att) setTodayAtt(att as { id: string; clock_in: string | null; clock_out: string | null; status: string });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-sm text-slate-500">Welcome back, {profile?.full_name}!</p>
      </div>

      {/* Clock In/Out Card */}
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-900">Today&apos;s Attendance</h2>
              <p className="text-sm text-slate-600 mt-1">
                {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
              {todayAtt?.clock_in && (
                <p className="text-xs text-slate-500 mt-1">
                  Clock in: {new Date(todayAtt.clock_in).toLocaleTimeString()}
                  {todayAtt.clock_out && ` • Clock out: ${new Date(todayAtt.clock_out).toLocaleTimeString()}`}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {todayAtt?.status && (
                <Badge variant={todayAtt.status === "present" ? "success" : "secondary"} className="capitalize">
                  {todayAtt.status}
                </Badge>
              )}
              {!todayAtt?.clock_in ? (
                <Button onClick={handleClockIn} loading={loading} className="gap-2">
                  <Clock className="h-4 w-4" />
                  Clock In
                </Button>
              ) : !todayAtt?.clock_out ? (
                <Button onClick={handleClockOut} loading={loading} variant="outline" className="gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Clock Out
                </Button>
              ) : (
                <Badge variant="success">Completed</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard title="Present This Month" value={monthStats.present} subtitle="days" icon={Calendar} color="green" />
        <StatsCard title="Absent This Month" value={monthStats.absent} subtitle="days" icon={Clock} color="red" />
        <StatsCard title="Net Salary" value={formatCurrency(monthStats.netSalary)} subtitle="this month" icon={DollarSign} color="orange" />
      </div>
    </div>
  );
}
