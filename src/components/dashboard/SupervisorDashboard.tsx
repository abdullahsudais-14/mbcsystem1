"use client";

import { useEffect, useState } from "react";
import { Users, Clock, FolderOpen, Package } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { RecentActivity } from "./RecentActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/utils";

export function SupervisorDashboard() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const [stats, setStats] = useState({ teamSize: 0, presentToday: 0, activeProjects: 0, pendingRequests: 0 });
  const [recentAttendance, setRecentAttendance] = useState<Array<{ employee_name: string; status: string; clock_in: string | null }>>([]);

  useEffect(() => {
    if (!tenantId) return;
    const today = new Date().toISOString().split("T")[0];

    const fetch = async () => {
      const [emp, att, proj, matReq] = await Promise.all([
        supabase.from("employees").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("attendance").select("status", { count: "exact" }).eq("tenant_id", tenantId).eq("date", today).eq("status", "present"),
        supabase.from("projects").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "active"),
        supabase.from("material_requests").select("id", { count: "exact" }).eq("tenant_id", tenantId).eq("status", "pending"),
      ]);

      setStats({
        teamSize: emp.count || 0,
        presentToday: att.count || 0,
        activeProjects: proj.count || 0,
        pendingRequests: matReq.count || 0,
      });

      const { data: attData } = await supabase
        .from("attendance")
        .select("status,clock_in,employees(full_name)")
        .eq("tenant_id", tenantId)
        .eq("date", today)
        .limit(5);

      if (attData) {
        setRecentAttendance(attData.map((a) => ({
          employee_name: (a.employees as { full_name: string } | null)?.full_name || "Unknown",
          status: a.status,
          clock_in: a.clock_in,
        })));
      }
    };
    fetch();
  }, [tenantId, supabase]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Supervisor Dashboard</h1>
        <p className="text-sm text-slate-500">Today&apos;s site overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Team Size" value={stats.teamSize} icon={Users} color="blue" />
        <StatsCard title="Present Today" value={stats.presentToday} icon={Clock} color="green" />
        <StatsCard title="Active Projects" value={stats.activeProjects} icon={FolderOpen} color="orange" />
        <StatsCard title="Pending Requests" value={stats.pendingRequests} icon={Package} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Today&apos;s Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            {recentAttendance.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">No attendance data yet</p>
            ) : (
              <div className="space-y-2">
                {recentAttendance.map((att, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <span className="text-sm font-medium">{att.employee_name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">
                        {att.clock_in ? new Date(att.clock_in).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                      </span>
                      <Badge
                        variant={att.status === "present" ? "success" : att.status === "late" ? "warning" : "destructive"}
                        className="capitalize"
                      >
                        {att.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <RecentActivity />
      </div>
    </div>
  );
}
