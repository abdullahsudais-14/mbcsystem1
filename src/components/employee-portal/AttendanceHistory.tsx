"use client";

import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Clock, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/hooks/useAuth";
import { useTenantSettings } from "@/hooks/useTenantSettings";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";

interface AttRecord {
  id: string;
  date: string;
  status: string;
  clock_in: string | null;
  clock_out: string | null;
  working_hours: number | null;
  overtime_hours: number | null;
  site_name?: string | null;
}

const STATUS_MAP: Record<string, { bg: string; text: string; dot: string; statusKey: string }> = {
  present:  { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-500",  statusKey: "present"  },
  absent:   { bg: "bg-red-50 border-red-200",         text: "text-red-600",     dot: "bg-red-500",      statusKey: "absent"   },
  late:     { bg: "bg-yellow-50 border-yellow-200",   text: "text-yellow-700",  dot: "bg-yellow-400",   statusKey: "late"     },
  half_day: { bg: "bg-orange-50 border-orange-200",   text: "text-orange-700",  dot: "bg-orange-400",   statusKey: "half_day" },
  leave:    { bg: "bg-blue-50 border-blue-200",       text: "text-blue-700",    dot: "bg-blue-400",     statusKey: "leave"    },
};

export function AttendanceHistory() {
  const supabase = useSupabase();
  const { profile, tenantId } = useAuth();
  const { fmtDate, fmtTime } = useTenantSettings();
  const { t, locale } = useLanguage();

  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [records,   setRecords]   = useState<AttRecord[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState<AttRecord | null>(null);

  // Locale-aware month name
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(viewYear, viewMonth, 1));

  // Locale-aware short weekday names (Sun=0 … Sat=6)
  // Jan 4, 1970 was a Sunday
  const weekdays = [...Array(7)].map((_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(1970, 0, 4 + i))
  );

  // Translated status labels
  const STATUS_LABELS: Record<string, string> = {
    present:  t("attendance.present"),
    absent:   t("attendance.absent"),
    late:     t("attendance.late"),
    half_day: t("attendance.halfDay"),
    leave:    t("attendance.onLeave"),
  };

  const fetchRecords = useCallback(async () => {
    if (!profile?.employee_id || !tenantId) { setLoading(false); return; }
    setLoading(true);
    const from = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const to = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${lastDay}`;

    const { data } = await supabase
      .from("attendance")
      .select("id, date, status, clock_in, clock_out, working_hours, overtime_hours, sites(name)")
      .eq("tenant_id", tenantId)
      .eq("employee_id", profile.employee_id)
      .gte("date", from)
      .lte("date", to)
      .order("date", { ascending: false });

    setRecords((data || []).map((r) => ({
      ...r,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      site_name: (r.sites as any)?.name || null,
    })) as AttRecord[]);
    setLoading(false);
  }, [profile, tenantId, supabase, viewMonth, viewYear]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const prev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const next = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  // Build calendar grid
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const recordsByDate = Object.fromEntries(records.map((r) => [r.date, r]));

  // Summary stats
  const summary = {
    present:  records.filter((r) => r.status === "present").length,
    absent:   records.filter((r) => r.status === "absent").length,
    late:     records.filter((r) => r.status === "late").length,
    leave:    records.filter((r) => r.status === "leave").length,
    overtime: records.reduce((s, r) => s + (r.overtime_hours || 0), 0),
    hours:    records.reduce((s, r) => s + (r.working_hours || 0), 0),
  };

  return (
    <div className="space-y-4 p-4 md:p-6">

      {/* ── Month navigation ─────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={prev}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <p className="text-base font-bold text-slate-800">{monthName} {viewYear}</p>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-xl"
          onClick={next}
          disabled={viewYear === today.getFullYear() && viewMonth >= today.getMonth()}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* ── Summary chips ────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: t("attendance.present"),  value: summary.present,                 dot: "bg-emerald-500" },
          { label: t("attendance.absent"),   value: summary.absent,                  dot: "bg-red-500" },
          { label: t("attendance.late"),     value: summary.late,                    dot: "bg-yellow-400" },
          { label: t("attendance.onLeave"),  value: summary.leave,                   dot: "bg-blue-400" },
          { label: t("employee.otHrs"),      value: summary.overtime.toFixed(1),     dot: "bg-purple-400" },
          { label: t("employee.totalHrs"),   value: summary.hours.toFixed(1),        dot: "bg-orange-400" },
        ].map(({ label, value, dot }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-100 p-3 flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <div className={`h-2 w-2 rounded-full ${dot}`} />
              <p className="text-[10px] text-slate-400 font-medium">{label}</p>
            </div>
            <p className="text-lg font-bold text-slate-800">{value}</p>
          </div>
        ))}
      </div>

      {/* ── Calendar + detail: side-by-side on desktop ──────── */}
      <div className="md:grid md:grid-cols-2 md:gap-4 md:items-start space-y-4 md:space-y-0">

      {/* ── Calendar grid ────────────────────────────────────── */}
      <Card className="border-slate-100">
        <CardContent className="p-4">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {weekdays.map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold text-slate-400 py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for first-day offset */}
            {[...Array(firstDow)].map((_, i) => <div key={`e${i}`} />)}

            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const rec = recordsByDate[dateStr];
              const isToday = dateStr === today.toISOString().split("T")[0];
              const isFuture = new Date(dateStr) > today;
              const cfg = rec ? STATUS_MAP[rec.status] : null;

              return (
                <button
                  key={day}
                  disabled={isFuture || !rec}
                  onClick={() => setSelected(rec || null)}
                  className={cn(
                    "aspect-square rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-all",
                    isToday ? "ring-2 ring-orange-400 ring-offset-1" : "",
                    cfg ? "cursor-pointer hover:opacity-80" : isFuture ? "opacity-30" : "opacity-50",
                    selected?.date === dateStr ? "ring-2 ring-orange-500 ring-offset-1" : ""
                  )}
                >
                  <span className={cn("text-[11px]", cfg ? cfg.text : "text-slate-400")}>{day}</span>
                  {cfg && <div className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-slate-100">
            {Object.entries(STATUS_MAP).map(([key, v]) => (
              <div key={key} className="flex items-center gap-1">
                <div className={`h-2 w-2 rounded-full ${v.dot}`} />
                <span className="text-[10px] text-slate-400">{STATUS_LABELS[key]}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Selected day detail ──────────────────────────────── */}
      {selected ? (() => {
        const cfg = STATUS_MAP[selected.status] || STATUS_MAP.absent;
        return (
          <Card className={`border ${cfg.bg}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-800">
                  {fmtDate(selected.date)}
                </p>
                <Badge className={`text-xs ${cfg.bg} ${cfg.text} border`}>
                  {STATUS_LABELS[selected.status] ?? selected.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-400 mb-0.5">{t("employee.clockIn")}</p>
                  <p className="font-semibold text-slate-700">
                    {fmtTime(selected.clock_in)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 mb-0.5">{t("employee.clockOut")}</p>
                  <p className="font-semibold text-slate-700">
                    {fmtTime(selected.clock_out)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 mb-0.5">{t("employee.workingHours")}</p>
                  <p className="font-semibold text-slate-700">{selected.working_hours?.toFixed(2) ?? "—"} hrs</p>
                </div>
                <div>
                  <p className="text-slate-400 mb-0.5">{t("employee.overtime")}</p>
                  <p className="font-semibold text-slate-700">{selected.overtime_hours ?? 0} hrs</p>
                </div>
              </div>
              {selected.site_name && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {t("employee.site")} <strong>{selected.site_name}</strong>
                </p>
              )}
            </CardContent>
          </Card>
        );
      })() : (
        <div className="hidden md:flex items-center justify-center h-full min-h-[200px] rounded-xl border border-dashed border-slate-200 text-slate-400 text-sm">
          {t("employee.tapForDetails")}
        </div>
      )}

      </div>{/* end md:grid-cols-2 */}

      {/* ── Records list ─────────────────────────────────────── */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3">{t("employee.allRecords")}</p>
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : records.length === 0 ? (
          <Card className="border-slate-100">
            <CardContent className="py-10 text-center">
              <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">{t("employee.noRecords")}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {records.map((r) => {
              const cfg = STATUS_MAP[r.status] || STATUS_MAP.absent;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className={cn(
                    "w-full text-left rounded-xl border p-3 flex items-center gap-3 transition-all hover:shadow-sm",
                    selected?.id === r.id ? "ring-2 ring-orange-400" : "",
                    cfg.bg
                  )}
                >
                  <div className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {fmtDate(r.date)}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {r.clock_in
                        ? `${fmtTime(r.clock_in)} – ${r.clock_out ? fmtTime(r.clock_out) : t("employee.ongoing")}`
                        : t("employee.noCheckIn")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className={`text-xs font-semibold ${cfg.text}`}>
                      {STATUS_LABELS[r.status] ?? r.status}
                    </span>
                    {r.working_hours != null && (
                      <span className="text-[10px] text-slate-400">{r.working_hours.toFixed(1)}h</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
