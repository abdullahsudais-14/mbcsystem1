"use client";

import { useEffect, useState } from "react";
import {
  Activity, Clock, Zap, TrendingUp, BarChart2,
  Users, Footprints, MapPin, Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
} from "recharts";

interface DailyActivity {
  name: string;
  present: number;
  total_hours: number;
  avg_hours: number;
}

interface TopWorker {
  full_name: string;
  employee_code: string;
  days: number;
  total_hours: number;
  avg_clock_in: string | null;
}

interface SiteActivity {
  site_name: string;
  workers: number;
  avg_hours: number;
}

export function ActivityAnalytics() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { t } = useLanguage();

  const [weekData, setWeekData]         = useState<DailyActivity[]>([]);
  const [topWorkers, setTopWorkers]     = useState<TopWorker[]>([]);
  const [siteActivity, setSiteActivity] = useState<SiteActivity[]>([]);
  const [loading, setLoading]           = useState(true);
  const [period, setPeriod]             = useState<"7" | "14" | "30">("7");

  useEffect(() => {
    if (!tenantId) return;
    setLoading(true);

    const fetchData = async () => {
      const days = parseInt(period);
      const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const today  = new Date().toISOString().split("T")[0];

      // ── Daily attendance + hours ─────────────────────────────────
      const dailyArr: DailyActivity[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];
        const name = i === 0 ? t("dashboard.today") : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

        const { data } = await supabase
          .from("attendance")
          .select("status, working_hours")
          .eq("tenant_id", tenantId)
          .eq("date", dateStr);

        const present = (data || []).filter((a) => ["present", "late"].includes(a.status)).length;
        const totalHours = (data || []).reduce((s, a) => s + (a.working_hours ?? 0), 0);
        dailyArr.push({
          name: days <= 7 ? d.toLocaleDateString("en-US", { weekday: "short" }) : name,
          present,
          total_hours: Math.round(totalHours * 10) / 10,
          avg_hours: present > 0 ? Math.round((totalHours / present) * 10) / 10 : 0,
        });
      }
      setWeekData(dailyArr);

      // ── Top workers by attendance ─────────────────────────────────
      const { data: attData } = await supabase
        .from("attendance")
        .select("employee_id, status, working_hours, clock_in, employees(full_name, employee_code)")
        .eq("tenant_id", tenantId)
        .in("status", ["present", "late"])
        .gte("date", cutoff)
        .lte("date", today);

      if (attData) {
        type EmpAgg = { name: string; code: string; days: number; hours: number; clockIns: number[] };
        const emp: Record<string, EmpAgg> = {};
        for (const a of attData) {
          const id = a.employee_id;
          if (!emp[id]) {
            emp[id] = {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              name: (a.employees as any)?.full_name ?? "Unknown",
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              code: (a.employees as any)?.employee_code ?? "",
              days: 0, hours: 0, clockIns: [],
            };
          }
          emp[id].days++;
          emp[id].hours += a.working_hours ?? 0;
          if (a.clock_in) {
            const h = new Date(a.clock_in).getHours() * 60 + new Date(a.clock_in).getMinutes();
            emp[id].clockIns.push(h);
          }
        }

        const workers: TopWorker[] = Object.values(emp)
          .sort((a, b) => b.hours - a.hours)
          .slice(0, 5)
          .map((e) => {
            const avgMins = e.clockIns.length
              ? Math.round(e.clockIns.reduce((s, m) => s + m, 0) / e.clockIns.length)
              : null;
            const avgClockIn = avgMins != null
              ? `${String(Math.floor(avgMins / 60)).padStart(2, "0")}:${String(avgMins % 60).padStart(2, "0")}`
              : null;
            return { full_name: e.name, employee_code: e.code, days: e.days, total_hours: Math.round(e.hours * 10) / 10, avg_clock_in: avgClockIn };
          });

        setTopWorkers(workers);
      }

      // ── Site-level activity ────────────────────────────────────────
      const { data: siteAtt } = await supabase
        .from("attendance")
        .select("site_id, working_hours, status, sites(name)")
        .eq("tenant_id", tenantId)
        .eq("date", today)
        .not("site_id", "is", null);

      if (siteAtt) {
        type SiteAgg = { name: string; workers: number; hours: number };
        const byS: Record<string, SiteAgg> = {};
        for (const a of siteAtt) {
          if (!["present", "late"].includes(a.status)) continue;
          const id = a.site_id as string;
          if (!byS[id]) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            byS[id] = { name: (a.sites as any)?.name ?? "Unknown", workers: 0, hours: 0 };
          }
          byS[id].workers++;
          byS[id].hours += a.working_hours ?? 0;
        }
        setSiteActivity(
          Object.values(byS).map((s) => ({
            site_name: s.name,
            workers: s.workers,
            avg_hours: s.workers > 0 ? Math.round((s.hours / s.workers) * 10) / 10 : 0,
          }))
        );
      }

      setLoading(false);
    };

    fetchData();
  }, [tenantId, supabase, period]);

  const totalPresent = weekData.reduce((s, d) => s + d.present, 0);
  const totalHours   = weekData.reduce((s, d) => s + d.total_hours, 0);
  const avgPresent   = weekData.length > 0 ? Math.round(totalPresent / weekData.length) : 0;

  return (
    <div className="space-y-5">
      {/* Section header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-purple-500" />
          <h2 className="text-sm font-semibold text-slate-800">{t("dashboard.workforceAnalytics")}</h2>
        </div>
        <div className="flex gap-1">
          {(["7", "14", "30"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "text-xs font-semibold px-3 py-1.5 rounded-full border transition-all",
                period === p
                  ? "bg-purple-600 text-white border-purple-600"
                  : "text-slate-500 border-slate-200 hover:border-slate-400"
              )}
            >
              {p}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Users,       label: t("dashboard.avgDailyPresent"),  value: avgPresent,                     color: "text-emerald-600", bg: "bg-emerald-50" },
          { icon: Clock,       label: t("dashboard.totalHoursWorked"), value: `${totalHours.toFixed(0)}h`,    color: "text-blue-600",    bg: "bg-blue-50"    },
          { icon: TrendingUp,  label: t("dashboard.daysTracked"),      value: parseInt(period),               color: "text-orange-600",  bg: "bg-orange-50"  },
          { icon: BarChart2,   label: t("dashboard.activeSitesToday"), value: siteActivity.length,            color: "text-purple-600",  bg: "bg-purple-50"  },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <Card key={label} className="border-slate-100">
            <CardContent className="p-4">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", bg)}>
                <Icon className={cn("h-4 w-4", color)} />
              </div>
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-xl font-bold text-slate-800 mt-0.5">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Daily presence chart */}
        <Card className="border-slate-100">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm flex items-center gap-2 text-slate-800">
              <Users className="h-4 w-4 text-emerald-500" />
              {t("dashboard.dailyPresence")} ({period} {t("dashboard.days")})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? (
              <div className="h-48 bg-slate-100 animate-pulse rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weekData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                  <Bar dataKey="present" name="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Avg hours trend */}
        <Card className="border-slate-100">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm flex items-center gap-2 text-slate-800">
              <Clock className="h-4 w-4 text-blue-500" />
              {t("dashboard.avgWorkingHours")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? (
              <div className="h-48 bg-slate-100 animate-pulse rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weekData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                  <Line type="monotone" dataKey="avg_hours" name="Avg Hours" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: Top Workers + Site Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Top 5 workers by hours */}
        <Card className="border-slate-100">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm flex items-center gap-2 text-slate-800">
              <Zap className="h-4 w-4 text-orange-500" />
              {t("dashboard.topPerformers")} — {period} {t("dashboard.days")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 p-0">
            {loading ? (
              <div className="p-4 space-y-2">
                {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : topWorkers.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">{t("dashboard.noAttendanceForPeriod")}</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {topWorkers.map((w, idx) => (
                  <div key={w.employee_code} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/60 transition-colors">
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                      idx === 0 ? "bg-yellow-100 text-yellow-700"
                      : idx === 1 ? "bg-slate-100 text-slate-600"
                      : idx === 2 ? "bg-orange-100 text-orange-600"
                      : "bg-slate-50 text-slate-500"
                    )}>
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{w.full_name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{w.employee_code}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-slate-700">{w.total_hours}h</p>
                      <p className="text-[10px] text-slate-400">{w.days} days</p>
                    </div>
                    {w.avg_clock_in && (
                      <Badge className="text-[10px] bg-blue-50 text-blue-600 border-blue-100 font-medium">
                        avg {w.avg_clock_in}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Site activity today */}
        <Card className="border-slate-100">
          <CardHeader className="pb-2 border-b border-slate-100">
            <CardTitle className="text-sm flex items-center gap-2 text-slate-800">
              <MapPin className="h-4 w-4 text-blue-500" />
              {t("dashboard.todaySiteActivity")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 p-0">
            {loading ? (
              <div className="p-4 space-y-2">
                {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : siteActivity.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">{t("dashboard.noSiteActivityToday")}</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {siteActivity.map((s) => (
                  <div key={s.site_name} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/60 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-4 w-4 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{s.site_name}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-700">{s.workers}</p>
                        <p className="text-[10px] text-slate-400">{t("dashboard.workers")}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-blue-600">{s.avg_hours}h</p>
                        <p className="text-[10px] text-slate-400">{t("dashboard.avgHrs")}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
