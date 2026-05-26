"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, CheckCircle2, XCircle, AlertCircle, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { WorkEntryModal, type WorkEntryPayload } from "@/components/attendance/WorkEntryModal";
import { useAttendance } from "@/hooks/useAttendance";
import { useAuth } from "@/hooks/useAuth";
import { useSupabase } from "@/hooks/useSupabase";
import { LiveClock } from "@/components/ui/LiveClock";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { useLanguage } from "@/hooks/useLanguage";
import type { Attendance, Employee, Site } from "@/types";

export function AttendanceTracker() {
  const { profile, tenantId, isSupervisor, isAdmin } = useAuth();
  const supabase = useSupabase();
  const { clockIn, clockOut, getTodayAttendance, loading } = useAttendance();
  const { fmtTime } = useTenantSettings();
  const { t } = useLanguage();
  const [todayAtt, setTodayAtt] = useState<Attendance | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [selectedSite, setSelectedSite] = useState<string>("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showWorkModal, setShowWorkModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!tenantId) return;

    const fetchData = async () => {
      if (isSupervisor() || isAdmin()) {
        const { data } = await supabase
          .from("employees")
          .select("id,full_name,employee_code")
          .eq("tenant_id", tenantId)
          .eq("status", "active")
          .order("full_name");
        if (data) setEmployees(data as Employee[]);
      } else if (profile?.employee_id) {
        setSelectedEmployee(profile.employee_id);
        const att = await getTodayAttendance(profile.employee_id);
        setTodayAtt(att);
      }

      const { data: siteData } = await supabase
        .from("sites")
        .select("id,name")
        .eq("tenant_id", tenantId)
        .eq("status", "active");
      if (siteData) setSites(siteData as Site[]);
    };

    fetchData();
  }, [tenantId, profile, supabase, isSupervisor, isAdmin, getTodayAttendance]);

  useEffect(() => {
    if (selectedEmployee) {
      getTodayAttendance(selectedEmployee).then(setTodayAtt);
    }
  }, [selectedEmployee, getTodayAttendance]);

  const handleClockIn = async () => {
    if (!selectedEmployee) return;
    const att = await clockIn(selectedEmployee, selectedSite || undefined);
    if (att) setTodayAtt(att);
  };

  // Opens the work-entry modal instead of clocking out directly
  const handleClockOutClick = () => {
    if (!todayAtt?.id) return;
    setShowWorkModal(true);
  };

  const doClockOut = async (payload?: WorkEntryPayload | null) => {
    if (!todayAtt?.id) return;
    setShowWorkModal(false);
    const att = await clockOut(todayAtt.id, payload);
    if (att) setTodayAtt(att);
  };

  // Parse saved work entries for today's summary
  const savedWork = (() => {
    if (!todayAtt?.notes) return null;
    try {
      const p = JSON.parse(todayAtt.notes as string);
      return Array.isArray(p.tasks) && p.tasks.length > 0 ? p : null;
    } catch {
      return null;
    }
  })();

  const statusIcon =
    todayAtt?.status === "present" ? <CheckCircle2 className="h-5 w-5 text-green-500" />
    : todayAtt?.status === "absent" ? <XCircle className="h-5 w-5 text-red-500" />
    : <AlertCircle className="h-5 w-5 text-yellow-500" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-orange-500" />
          {t("attendance.clockInOut")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Live Clock */}
        <div className="text-center py-4 bg-slate-50 rounded-xl">
          <p className="text-3xl font-bold text-slate-900 font-mono">
            <LiveClock showSeconds />
          </p>
          <p className="text-sm text-slate-500 mt-1">
            <LiveClock showDate timeClassName="hidden" dateClassName="text-slate-500" showTimezone tzClassName="ml-1 text-slate-400 text-xs" />
          </p>
        </div>

        {/* Employee Selection (for supervisors/admins) */}
        {(isSupervisor() || isAdmin()) && (
          <div className="space-y-1.5">
            <Label>{t("employees.employee")}</Label>
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger>
                <SelectValue placeholder={`${t("employees.employee")}…`} />
              </SelectTrigger>
              <SelectContent>
                {employees.map(emp => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.full_name} ({emp.employee_code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Site Selection */}
        <div className="space-y-1.5">
          <Label>{t("employee.selectSiteOptional")}</Label>
          <Select value={selectedSite} onValueChange={setSelectedSite}>
            <SelectTrigger>
              <SelectValue placeholder={`${t("sites.name")}…`} />
            </SelectTrigger>
            <SelectContent>
              {sites.map(site => (
                <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current Status */}
        {todayAtt && (
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
            {statusIcon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium capitalize">{t("common.status")}: {todayAtt.status}</p>
              <p className="text-xs text-slate-500">
                {todayAtt.clock_in && `${t("attendance.checkIn")}: ${fmtTime(todayAtt.clock_in)}`}
                {todayAtt.clock_out && ` • ${t("attendance.checkOut")}: ${fmtTime(todayAtt.clock_out)}`}
                {(todayAtt as any).working_hours != null && ` • ${(todayAtt as any).working_hours}h`}
              </p>
              {/* Work entry badges */}
              {savedWork && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {savedWork.tasks.map((t: { type: string; quantity: number; unit: string }, i: number) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-0.5 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700"
                    >
                      <Hammer className="h-2.5 w-2.5" />
                      {t.quantity} {t.unit} {t.type}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {todayAtt.clock_in_method === "gps" && (
              <Badge variant="info" className="ml-auto text-xs gap-1 shrink-0">
                <MapPin className="h-3 w-3" />
                GPS
              </Badge>
            )}
          </div>
        )}

        {/* Clock In/Out Buttons */}
        <div className="flex gap-2">
          <Button
            className="flex-1 gap-2"
            onClick={handleClockIn}
            loading={loading}
            disabled={!selectedEmployee || !!todayAtt?.clock_in}
          >
            <Clock className="h-4 w-4" />
            {t("employee.clockIn")}
          </Button>
          <Button
            className="flex-1 gap-2"
            variant="outline"
            onClick={handleClockOutClick}
            loading={loading}
            disabled={!selectedEmployee || !todayAtt?.clock_in || !!todayAtt?.clock_out}
          >
            <CheckCircle2 className="h-4 w-4" />
            {t("employee.clockOut")}
          </Button>
        </div>
      </CardContent>

      {/* Work Entry Modal */}
      <WorkEntryModal
        open={showWorkModal}
        loading={loading}
        onSubmit={(payload) => doClockOut(payload)}
        onSkip={() => doClockOut(null)}
      />
    </Card>
  );
}
