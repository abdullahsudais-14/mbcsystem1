"use client";

import { useEffect, useState, useCallback } from "react";
import {
  MapPin, Clock, CheckCircle2, XCircle, Timer,
  Wifi, WifiOff, Activity, Users, RefreshCw, Navigation,
  CalendarDays, ChevronDown, ChevronUp, Circle,
  Footprints, Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";

interface EmployeeStatus {
  id: string;
  full_name: string;
  employee_code: string;
  designation: string | null;
  site_name: string | null;
  profile_id: string | null;
  attendance: {
    status: string | null;
    clock_in: string | null;
    clock_out: string | null;
    working_hours: number | null;
    clock_in_lat: number | null;
    clock_in_lng: number | null;
  } | null;
  last_location: {
    lat: number;
    lng: number;
    accuracy: number;
    recorded_at: string;
  } | null;
}

// Map of profile_id → last seen timestamp (from Realtime presence)
type PresenceMap = Record<string, number>;

const ATT_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  present:  { label: "Present",  color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> },
  absent:   { label: "Absent",   color: "text-red-700",     bg: "bg-red-50 border-red-200",         icon: <XCircle className="h-3.5 w-3.5 text-red-500" /> },
  late:     { label: "Late",     color: "text-yellow-700",  bg: "bg-yellow-50 border-yellow-200",   icon: <Timer className="h-3.5 w-3.5 text-yellow-500" /> },
  half_day: { label: "Half Day", color: "text-orange-700",  bg: "bg-orange-50 border-orange-200",   icon: <Timer className="h-3.5 w-3.5 text-orange-400" /> },
  leave:    { label: "On Leave", color: "text-blue-700",    bg: "bg-blue-50 border-blue-200",       icon: <CalendarDays className="h-3.5 w-3.5 text-blue-400" /> },
};

function minutesAgo(isoString: string, t: (key: string, params?: Record<string, string | number>) => string): string {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 60_000);
  if (diff < 1)  return t("monitor.justNow");
  if (diff < 60) return t("monitor.minutesAgo", { n: diff });
  const h = Math.floor(diff / 60);
  return t("monitor.hoursAgo", { h, m: diff % 60 });
}

function OnlineDot({ isOnline, lastSeen }: { isOnline: boolean; lastSeen?: number }) {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <div className={cn(
        "h-2.5 w-2.5 rounded-full flex-shrink-0 transition-all",
        isOnline ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-200" : "bg-slate-300"
      )} />
      <span className={cn("text-[10px] font-medium", isOnline ? "text-emerald-600" : "text-slate-400")}>
        {isOnline ? t("monitor.online") : lastSeen ? `${minutesAgo(new Date(lastSeen).toISOString(), t)}` : t("monitor.offline")}
      </span>
    </div>
  );
}

function EmployeeCard({ emp, presenceMap }: { emp: EmployeeStatus; presenceMap: PresenceMap }) {
  const [expanded, setExpanded] = useState(false);
  const { fmtTime } = useTenantSettings();
  const { t } = useLanguage();
  const att = emp.attendance;
  const loc = emp.last_location;
  const attCfg = att?.status ? ATT_CONFIG[att.status] : null;

  const liveMinutes = att?.clock_in && !att.clock_out
    ? Math.floor((Date.now() - new Date(att.clock_in).getTime()) / 60_000)
    : null;

  const locFresh = loc
    ? (Date.now() - new Date(loc.recorded_at).getTime()) < 5 * 60_000
    : false;

  // Online status via presence — within last 5 minutes
  const lastSeen = emp.profile_id ? presenceMap[emp.profile_id] : undefined;
  const isOnline = lastSeen != null && Date.now() - lastSeen < 5 * 60_000;

  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden bg-white hover:shadow-sm transition-all">
      {/* Main row */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Avatar with online ring */}
        <div className="relative flex-shrink-0">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-orange-100 text-orange-700 text-xs font-bold">
              {getInitials(emp.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className={cn(
            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white",
            isOnline ? "bg-emerald-400" : "bg-slate-300"
          )} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{emp.full_name}</p>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            {emp.employee_code}
            {emp.designation && <> · {emp.designation}</>}
            {emp.site_name && <> · {emp.site_name}</>}
          </p>
        </div>

        {/* Right side badges */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <OnlineDot isOnline={isOnline} lastSeen={lastSeen} />
          {attCfg ? (
            <Badge className={cn("text-[10px] gap-1 border font-medium", attCfg.bg, attCfg.color)}>
              {attCfg.icon}
              {att?.status === "present" ? t("attendance.present")
                : att?.status === "absent" ? t("attendance.absent")
                : att?.status === "late" ? t("attendance.late")
                : att?.status === "half_day" ? t("attendance.halfDay")
                : att?.status === "leave" ? t("attendance.onLeave")
                : attCfg.label}
            </Badge>
          ) : (
            <Badge className="text-[10px] bg-slate-50 text-slate-500 border border-slate-200">
              {t("monitor.noRecord")}
            </Badge>
          )}
          {/* GPS freshness dot */}
          <div
            className={cn("h-2 w-2 rounded-full flex-shrink-0", locFresh ? "bg-blue-400" : "bg-slate-200")}
            title={locFresh ? "Location updated recently" : "Location stale or unavailable"}
          />
          {expanded ? <ChevronUp className="h-3.5 w-3.5 text-slate-400" /> : <ChevronDown className="h-3.5 w-3.5 text-slate-400" />}
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 py-3 bg-slate-50 space-y-3">

          {/* Online status card */}
          <div className={cn(
            "flex items-center gap-2.5 p-2.5 rounded-lg border text-xs",
            isOnline
              ? "bg-emerald-50 border-emerald-100 text-emerald-700"
              : "bg-white border-slate-100 text-slate-500"
          )}>
            <Activity className={cn("h-4 w-4 flex-shrink-0", isOnline ? "text-emerald-500" : "text-slate-400")} />
            <div>
              {isOnline
                ? <><span className="font-semibold">{t("monitor.appOpen")}</span> — {t("monitor.employeeActive")}</>
                : lastSeen
                  ? <>{t("monitor.lastSeenTime", { time: minutesAgo(new Date(lastSeen).toISOString(), t) })}</>
                  : <>{t("monitor.noPortalActivity")}</>
              }
            </div>
          </div>

          {/* Attendance detail */}
          {att?.clock_in && (
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-white rounded-lg p-2 border border-slate-100">
                <p className="text-slate-400 text-[10px]">{t("monitor.clockIn")}</p>
                <p className="font-semibold text-slate-800">
                  {fmtTime(att.clock_in)}
                </p>
              </div>
              <div className="bg-white rounded-lg p-2 border border-slate-100">
                <p className="text-slate-400 text-[10px]">{t("monitor.clockOut")}</p>
                <p className="font-semibold text-slate-800">
                  {att.clock_out ? fmtTime(att.clock_out) : "—"}
                </p>
              </div>
              <div className="bg-white rounded-lg p-2 border border-slate-100">
                <p className="text-slate-400 text-[10px]">{t("monitor.duration")}</p>
                <p className="font-semibold text-slate-800">
                  {att.working_hours != null
                    ? `${att.working_hours.toFixed(1)}h`
                    : liveMinutes != null
                    ? `${Math.floor(liveMinutes / 60)}h ${liveMinutes % 60}m`
                    : "—"}
                </p>
              </div>
            </div>
          )}

          {/* Last known GPS */}
          <div className={cn(
            "flex items-center gap-2.5 p-2.5 rounded-lg border text-xs",
            loc ? "bg-white border-slate-100" : "bg-slate-100 border-slate-200"
          )}>
            <Navigation className={cn("h-4 w-4 flex-shrink-0", loc ? "text-blue-500" : "text-slate-400")} />
            {loc ? (
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-700">
                  {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  <span className="text-slate-400 ml-1">±{loc.accuracy}m</span>
                </p>
                <p className={cn("text-[10px] mt-0.5", locFresh ? "text-emerald-600" : "text-slate-400")}>
                  {locFresh ? "• " : ""}{minutesAgo(loc.recorded_at, t)}
                </p>
              </div>
            ) : (
              <p className="text-slate-400">{t("monitor.noGpsData")}</p>
            )}
          </div>

          {/* Clock-in location */}
          {att?.clock_in_lat && (
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <MapPin className="h-3 w-3 text-slate-400" />
              {t("monitor.clockInGps")} {att.clock_in_lat.toFixed(4)}, {att.clock_in_lng?.toFixed(4)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EmployeeMonitor() {
  const supabase = useSupabase();
  const { tenantId } = useAuth();
  const { fmtTime } = useTenantSettings();
  const { t } = useLanguage();
  const [employees, setEmployees] = useState<EmployeeStatus[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<"all" | "present" | "absent" | "online" | "no_record">("all");
  const [now, setNow]             = useState(new Date());
  const [presenceMap, setPresenceMap] = useState<PresenceMap>({});

  // Tick every minute so relative timestamps stay fresh
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const fetchData = useCallback(async () => {
    if (!tenantId) return;
    setLoading(true);

    const todayStr = new Date().toISOString().split("T")[0];

    const { data: empData } = await supabase
      .from("employees")
      .select("id, full_name, employee_code, designation, profile_id, sites ( name )")
      .eq("tenant_id", tenantId)
      .eq("status", "active")
      .order("full_name");

    if (!empData) { setLoading(false); return; }

    const empIds = empData.map((e) => e.id);

    const [attData, locData] = await Promise.all([
      supabase
        .from("attendance")
        .select("employee_id, status, clock_in, clock_out, working_hours, clock_in_lat, clock_in_lng")
        .eq("tenant_id", tenantId)
        .eq("date", todayStr)
        .in("employee_id", empIds),
      supabase
        .from("employee_locations")
        .select("employee_id, lat, lng, accuracy, recorded_at")
        .in("employee_id", empIds)
        .gte("recorded_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order("recorded_at", { ascending: false }),
    ]);

    const attMap = new Map((attData.data || []).map((a) => [a.employee_id, a]));

    type LocRow = { employee_id: string; lat: number; lng: number; accuracy: number | null; recorded_at: string };
    const locMap = new Map<string, LocRow>();
    for (const loc of ((locData.data || []) as LocRow[])) {
      if (!locMap.has(loc.employee_id)) locMap.set(loc.employee_id, loc);
    }

    const result: EmployeeStatus[] = empData.map((e) => {
      const att  = attMap.get(e.id) ?? null;
      const loc  = locMap.get(e.id) ?? null;
      const site = (e.sites as { name: string } | null);
      return {
        id:           e.id,
        full_name:    e.full_name,
        employee_code: e.employee_code,
        designation:  e.designation ?? null,
        site_name:    site?.name ?? null,
        profile_id:   (e as unknown as { profile_id: string | null }).profile_id ?? null,
        attendance:   att ? { status: att.status, clock_in: att.clock_in, clock_out: att.clock_out, working_hours: att.working_hours, clock_in_lat: att.clock_in_lat, clock_in_lng: att.clock_in_lng } : null,
        last_location: loc ? { lat: loc.lat, lng: loc.lng, accuracy: loc.accuracy ?? 0, recorded_at: loc.recorded_at } : null,
      };
    });

    setEmployees(result);
    setLoading(false);
  }, [supabase, tenantId]);

  // Supabase Realtime presence — track which profiles are online
  useEffect(() => {
    if (!tenantId) return;

    const channel = supabase.channel(`presence:tenant:${tenantId}`, {
      config: { presence: { key: "employee_presence" } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{ profileId: string; ts: number }>();
        const map: PresenceMap = {};
        Object.values(state).flat().forEach((p) => {
          // Keep the most recent ts per profileId
          if (!map[p.profileId] || map[p.profileId] < p.ts) map[p.profileId] = p.ts;
        });
        setPresenceMap({ ...map });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, tenantId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto refresh every 60 seconds
  useEffect(() => {
    const t = setInterval(fetchData, 60_000);
    return () => clearInterval(t);
  }, [fetchData]);

  const onlineCount = employees.filter((e) => {
    if (!e.profile_id) return false;
    const ls = presenceMap[e.profile_id];
    return ls != null && Date.now() - ls < 5 * 60_000;
  }).length;

  const filtered = employees.filter((e) => {
    if (filter === "present")   return ["present", "late"].includes(e.attendance?.status ?? "");
    if (filter === "absent")    return e.attendance?.status === "absent";
    if (filter === "no_record") return !e.attendance;
    if (filter === "online") {
      if (!e.profile_id) return false;
      const ls = presenceMap[e.profile_id];
      return ls != null && Date.now() - ls < 5 * 60_000;
    }
    return true;
  });

  const counts = {
    present:   employees.filter((e) => ["present", "late"].includes(e.attendance?.status ?? "")).length,
    absent:    employees.filter((e) => e.attendance?.status === "absent").length,
    no_record: employees.filter((e) => !e.attendance).length,
  };

  const locActive = employees.filter((e) => {
    if (!e.last_location) return false;
    return (Date.now() - new Date(e.last_location.recorded_at).getTime()) < 5 * 60_000;
  }).length;

  return (
    <div className="space-y-5">
      {/* Summary tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: t("monitor.totalActive"),   value: employees.length,  icon: Users,        color: "text-slate-600",   bg: "bg-slate-50"   },
          { label: t("monitor.presentToday"),  value: counts.present,    icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: t("monitor.absentToday"),   value: counts.absent,     icon: XCircle,      color: "text-red-500",     bg: "bg-red-50"     },
          { label: t("monitor.onlineNow"),     value: onlineCount,       icon: Zap,          color: "text-orange-500",  bg: "bg-orange-50"  },
          { label: t("monitor.liveLocation"),  value: locActive,         icon: Navigation,   color: "text-blue-500",    bg: "bg-blue-50"    },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border-slate-100">
            <CardContent className="p-4">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", bg)}>
                <Icon className={cn("h-4 w-4", color)} />
              </div>
              <p className="text-xs text-slate-400 font-medium">{label}</p>
              <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter + refresh */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {(["all", "online", "present", "absent", "no_record"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "text-xs font-semibold px-3 py-1.5 rounded-full border transition-all",
                filter === f
                  ? f === "online"
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
              )}
            >
              {f === "all"       && `${t("common.all")} (${employees.length})`}
              {f === "online"    && `🟢 ${t("monitor.online")} (${onlineCount})`}
              {f === "present"   && `${t("attendance.present")} (${counts.present})`}
              {f === "absent"    && `${t("attendance.absent")} (${counts.absent})`}
              {f === "no_record" && `${t("monitor.noRecord")} (${counts.no_record})`}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} className="gap-2">
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          {t("common.refresh")}
        </Button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 text-[11px] text-slate-400 flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse inline-block shadow-sm shadow-emerald-200" />
          {t("monitor.legendOnline")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400 inline-block" />
          {t("monitor.legendGps")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-300 inline-block" />
          {t("monitor.legendOffline")}
        </span>
      </div>

      {/* Employee list */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">{t("monitor.noEmployeesMatch")}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((emp) => (
            <EmployeeCard key={emp.id} emp={emp} presenceMap={presenceMap} />
          ))}
        </div>
      )}

      <p className="text-center text-[11px] text-slate-400">
        {t("monitor.lastUpdated", { time: fmtTime(now) })} · {t("monitor.autoRefreshNote")}
      </p>
    </div>
  );
}
