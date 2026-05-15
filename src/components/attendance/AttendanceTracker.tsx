"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAttendance } from "@/hooks/useAttendance";
import { useAuth } from "@/hooks/useAuth";
import { useSupabase } from "@/hooks/useSupabase";
import type { Attendance, Employee, Site } from "@/types";

export function AttendanceTracker() {
  const { profile, tenantId, isSupervisor, isAdmin } = useAuth();
  const supabase = useSupabase();
  const { clockIn, clockOut, getTodayAttendance, loading } = useAttendance();
  const [todayAtt, setTodayAtt] = useState<Attendance | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [selectedSite, setSelectedSite] = useState<string>("");
  const [currentTime, setCurrentTime] = useState(new Date());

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

  const handleClockOut = async () => {
    if (!todayAtt?.id) return;
    const att = await clockOut(todayAtt.id);
    if (att) setTodayAtt(att);
  };

  const statusIcon = todayAtt?.status === "present" ? <CheckCircle2 className="h-5 w-5 text-green-500" />
    : todayAtt?.status === "absent" ? <XCircle className="h-5 w-5 text-red-500" />
    : <AlertCircle className="h-5 w-5 text-yellow-500" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Clock className="h-4 w-4 text-orange-500" />
          Attendance Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Live Clock */}
        <div className="text-center py-4 bg-slate-50 rounded-xl">
          <p className="text-3xl font-bold text-slate-900 font-mono">
            {currentTime.toLocaleTimeString()}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {currentTime.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        {/* Employee Selection (for supervisors/admins) */}
        {(isSupervisor() || isAdmin()) && (
          <div className="space-y-1.5">
            <Label>Select Employee</Label>
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger>
                <SelectValue placeholder="Select employee..." />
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
          <Label>Site (Optional)</Label>
          <Select value={selectedSite} onValueChange={setSelectedSite}>
            <SelectTrigger>
              <SelectValue placeholder="Select site..." />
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
            <div>
              <p className="text-sm font-medium capitalize">Status: {todayAtt.status}</p>
              <p className="text-xs text-slate-500">
                {todayAtt.clock_in && `In: ${new Date(todayAtt.clock_in).toLocaleTimeString()}`}
                {todayAtt.clock_out && ` • Out: ${new Date(todayAtt.clock_out).toLocaleTimeString()}`}
              </p>
            </div>
            {todayAtt.clock_in_method === "gps" && (
              <Badge variant="info" className="ml-auto text-xs gap-1">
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
            Clock In
          </Button>
          <Button
            className="flex-1 gap-2"
            variant="outline"
            onClick={handleClockOut}
            loading={loading}
            disabled={!selectedEmployee || !todayAtt?.clock_in || !!todayAtt?.clock_out}
          >
            <CheckCircle2 className="h-4 w-4" />
            Clock Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
